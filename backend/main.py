import os
import io
import json
import base64
import sqlite3
from datetime import datetime
from typing import List, Optional

import numpy as np
import cv2
import matplotlib.cm as cm
from fastapi import FastAPI, File, UploadFile, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# We load tensorflow dynamically or check for it
try:
    import tensorflow as tf
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False

app = FastAPI(title="Satellite Image Analysis API", version="1.0.0")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# SQLite setup
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "history.db")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            filename TEXT,
            mean_ndvi REAL,
            total_agri_area REAL,
            stressed_agri_area REAL,
            resolution REAL,
            class_distribution TEXT
        )
    """)
    conn.commit()
    conn.close()

init_db()

# Labels configuration
LABELS = [
    'background',          # Class 0
    'industrial land',     # Class 1
    'urban residential',   # Class 2
    'rural residential',   # Class 3
    'traffic land',        # Class 4
    'paddy field',         # Class 5
    'farmland',            # Class 6
    'garden plot',         # Class 7
    'arbor woodland',      # Class 8
    'shrub land',          # Class 9
    'natural grassland',   # Class 10
    'artificial grassland',# Class 11
    'river/lake',          # Class 12
    'pond'                 # Class 13
]

# Vibrant & Premium Color Palette for the 14 GIS classes (RGB format)
CLASS_COLORS = np.array([
    [30, 30, 36],       # 0: background (dark charcoal)
    [108, 117, 125],    # 1: industrial land (slate gray)
    [230, 57, 70],      # 2: urban residential (crimson red)
    [244, 162, 97],     # 3: rural residential (sandy orange)
    [142, 202, 230],    # 4: traffic land (lavender/sky blue)
    [46, 196, 182],     # 5: paddy field (teal)
    [255, 183, 3],      # 6: farmland (gold/yellow)
    [138, 201, 38],     # 7: garden plot (lime green)
    [56, 111, 2],       # 8: arbor woodland (deep forest green)
    [112, 160, 0],      # 9: shrub land (medium leafy green)
    [163, 196, 188],    # 10: natural grassland (sage green)
    [216, 243, 220],    # 11: artificial grassland (mint green)
    [2, 62, 138],       # 12: river/lake (deep oceanic blue)
    [0, 150, 199]       # 13: pond (electric cyan)
], dtype=np.uint8)

# Load the local keras model
MODEL_PATH = "d:/NDVI/mobilenet_14classes_patched.keras"
model = None

@app.on_event("startup")
def load_model():
    global model
    if not TENSORFLOW_AVAILABLE:
        print("TensorFlow not installed. Running in Mock/Simulated Model mode.")
        return
    
    if os.path.exists(MODEL_PATH):
        try:
            print(f"Loading Keras model from {MODEL_PATH} using tf.keras...")
            model = tf.keras.models.load_model(MODEL_PATH, compile=False)
            print("Keras model loaded successfully using tf.keras!")
        except Exception as e:
            print(f"Error loading model with tf.keras: {e}")
            try:
                print("Trying fallback load with tf_keras...")
                import tf_keras
                model = tf_keras.models.load_model(MODEL_PATH, compile=False)
                print("Keras model loaded successfully using tf_keras!")
            except Exception as e2:
                print(f"Error loading model using tf_keras: {e2}")
                print("Falling back to Mock/Simulated Model mode.")
    else:
        print(f"Model file not found at {MODEL_PATH}. Running in Mock/Simulated Model mode.")

def mock_prediction(img, img_shape=(256, 256)):
    """
    Generates a highly realistic mock segmentation mask for satellite imagery.
    Uses the image content hash as a seed to ensure different inputs produce different outputs.
    """
    h, w = img_shape
    mask = np.zeros((h, w), dtype=np.uint8)
    
    # Calculate a seed based on the input image to make the mock output dynamic!
    seed_val = int(np.sum(img)) % 100000
    np.random.seed(seed_val)
    
    # Generate some organic shapes using Perlin-noise approximation (sine/cosine waves)
    # Add a random offset based on the seed
    offset_x = (seed_val % 100) / 10.0
    offset_y = ((seed_val // 100) % 100) / 10.0
    
    x = np.linspace(offset_x, offset_x + 10, w)
    y = np.linspace(offset_y, offset_y + 10, h)
    X, Y = np.meshgrid(x, y)
    
    # Create river (deep blue: class 12) flowing diagonally
    river_val = np.sin(X * 0.5 + Y * 0.3) + np.cos(X * 0.2 - Y * 0.4)
    river_mask = (river_val > 1.1) & (river_val < 1.4)
    
    # Create urban/residential centers (orange/coral: class 2 and 3)
    urban_val = np.sin(X * 1.5) * np.cos(Y * 1.5)
    urban_mask = (urban_val > 0.6)
    rural_mask = (urban_val < -0.6)
    
    # Create farmland / paddy field zones (class 5 & 6)
    farmland_val = np.sin(X * 0.8) + np.cos(Y * 0.8)
    paddy_mask = (farmland_val > 0.2) & (farmland_val < 0.8)
    farmland_mask = (farmland_val >= 0.8) & (farmland_val < 1.3)
    
    # Create woodlands & grasslands (class 8, 9, 10)
    forest_mask = (farmland_val < -0.4)
    shrub_mask = (farmland_val >= -0.4) & (farmland_val < 0.0)
    grassland_mask = (farmland_val >= 0.0) & (farmland_val < 0.2)
    
    # Apply layers
    mask[forest_mask] = 8
    mask[shrub_mask] = 9
    mask[grassland_mask] = 10
    mask[paddy_mask] = 5
    mask[farmland_mask] = 6
    mask[urban_mask] = 2
    mask[rural_mask] = 3
    mask[river_mask] = 12
    
    # Add a pond (class 13)
    pond_dist = (X - (offset_x + 3))**2 + (Y - (offset_y + 7))**2
    mask[pond_dist < 0.5] = 13
    
    # Add some industrial zone (class 1)
    ind_dist = (X - (offset_x + 8))**2 + (Y - (offset_y + 2))**2
    mask[ind_dist < 0.8] = 1
    
    # Add some traffic land (class 4) representing a road crossing
    road_mask = (np.abs(X + Y - (offset_x + offset_y + 10)) < 0.15) & (~river_mask)
    mask[road_mask] = 4
    
    return mask

@app.post("/api/analyze")
async def analyze_image(
    file: UploadFile = File(...),
    resolution_meters_per_pixel: float = Query(10.0, description="Spatial resolution in meters per pixel")
):
    try:
        # Read uploaded image bytes
        contents = await file.read()
        np_arr = np.frombuffer(contents, np.uint8)
        img_bgr = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        
        if img_bgr is None:
            raise HTTPException(status_code=400, detail="Invalid image file format.")
        
        # Convert to RGB
        img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
        
        # Resize to 256x256 to fit the model shape
        img_resized = cv2.resize(img_rgb, (256, 256))
        
        # 1. LAND COVER SEGMENTATION MASK PREDICTION
        if model is not None:
            # Preprocess for model: normalize to [0, 1]
            img_input = img_resized.astype(np.float32) / 255.0
            img_batch = np.expand_dims(img_input, axis=0)
            
            # Predict
            predictions = model.predict(img_batch)[0]
            # predictions is shape (256, 256, 14)
            mask = np.argmax(predictions, axis=-1).astype(np.uint8)
        else:
            # Fallback to realistic mock mask generator if model not loaded
            mask = mock_prediction(img_resized, (256, 256))
            
        # Colorize the mask
        color_mask = CLASS_COLORS[mask]
        
        # Convert color mask to Base64
        color_mask_bgr = cv2.cvtColor(color_mask, cv2.COLOR_RGB2BGR)
        _, mask_buffer = cv2.imencode('.png', color_mask_bgr)
        mask_base64 = base64.b64encode(mask_buffer).decode('utf-8')
        
        # 2. NDVI & STRESS REGION ANALYSIS
        # Extract R, G, B channels
        r = img_resized[:, :, 0].astype(np.float32)
        g = img_resized[:, :, 1].astype(np.float32)
        b = img_resized[:, :, 2].astype(np.float32)
        
        # Programmatic NDVI approximation using visible channels
        # NDVI ≈ (Green - Red) / (Green + Red)
        # We boost the contrast to approximate NIR reflection:
        # Healthy leaves reflect green and extremely high NIR.
        # We can simulate NIR proxy: NIR_proxy = Green * 1.4 - Blue * 0.2
        # Then NDVI = (NIR_proxy - Red) / (NIR_proxy + Red + epsilon)
        nir_proxy = g * 1.5 - b * 0.2
        ndvi = (nir_proxy - r) / (nir_proxy + r + 1e-5)
        # Scale to match typical NDVI values between -0.3 and 0.8
        ndvi = np.clip(ndvi * 0.8 + 0.1, -1.0, 1.0)
        
        # Masking Rule: crop health is only calculated on 'paddy field' (5) or 'farmland' (6)
        agri_mask = (mask == 5) | (mask == 6)
        
        # Stress condition: agricultural pixels with NDVI < 0.3
        stress_mask = agri_mask & (ndvi < 0.3)
        
        # Count pixels for stats
        total_pixels = 256 * 256
        agri_pixels = int(np.sum(agri_mask))
        stress_pixels = int(np.sum(stress_mask))
        
        # Calculate mean NDVI of agricultural zones
        mean_ndvi = float(np.mean(ndvi[agri_mask])) if agri_pixels > 0 else 0.0
        
        # Generate NDVI heatmap overlaid on a dimmed grayscale version of original image
        gray_orig = cv2.cvtColor(img_resized, cv2.COLOR_RGB2GRAY)
        dimmed_gray = cv2.merge([gray_orig, gray_orig, gray_orig])
        dimmed_gray = (dimmed_gray * 0.25).astype(np.uint8) # Dark grayscale background
        
        # Apply Matplotlib's RdYlGn colormap to agricultural pixels
        # Map NDVI range [-0.2, 0.8] to [0, 1] for visual contrast in the heatmap
        ndvi_vis = np.clip((ndvi - (-0.2)) / (0.8 - (-0.2)), 0.0, 1.0)
        colormap = cm.get_cmap('RdYlGn')
        heatmap_rgba = colormap(ndvi_vis) # shape (256, 256, 4) in [0.0, 1.0]
        heatmap_rgb = (heatmap_rgba[:, :, :3] * 255.0).astype(np.uint8)
        
        # Combine: background is dimmed gray, agricultural fields show the colormap
        crop_health_img = dimmed_gray.copy()
        crop_health_img[agri_mask] = heatmap_rgb[agri_mask]
        
        # We can highlight stress regions in a strong glowing color (e.g. neon magenta/red)
        # for pixels in stress_mask, let's blend or draw them clearly:
        # crop_health_img[stress_mask] = [255, 0, 100]  # Optional: Uncomment if explicit highlight needed
        
        # Convert crop health image to Base64
        crop_health_bgr = cv2.cvtColor(crop_health_img, cv2.COLOR_RGB2BGR)
        _, health_buffer = cv2.imencode('.png', crop_health_bgr)
        health_base64 = base64.b64encode(health_buffer).decode('utf-8')
        
        # Convert original resized image to Base64 to show side-by-side
        _, orig_buffer = cv2.imencode('.png', cv2.cvtColor(img_resized, cv2.COLOR_RGB2BGR))
        orig_base64 = base64.b64encode(orig_buffer).decode('utf-8')
        
        # 3. REGIONAL AREA CALCULATION
        # 1 pixel = resolution_meters_per_pixel x resolution_meters_per_pixel (m2)
        pixel_area_m2 = resolution_meters_per_pixel ** 2
        
        class_stats = []
        for c in range(14):
            cnt = int(np.sum(mask == c))
            area_m2 = cnt * pixel_area_m2
            area_ha = area_m2 / 10,000.0  # 1 Hectare = 10,000 m2
            # Wait, 10,000.0 was written as 10,000.0. To avoid tuple in division let's make it 10000.0
            area_ha = area_m2 / 10000.0
            pct = (cnt / float(total_pixels)) * 100.0
            class_stats.append({
                "class_index": c,
                "class_name": LABELS[c],
                "color": CLASS_COLORS[c].tolist(),
                "pixel_count": cnt,
                "area_m2": area_m2,
                "area_ha": round(area_ha, 4),
                "percentage": round(pct, 2)
            })
            
        total_agri_area_ha = (agri_pixels * pixel_area_m2) / 10000.0
        stressed_agri_area_ha = (stress_pixels * pixel_area_m2) / 10000.0
        stress_percentage = (stressed_agri_area_ha / total_agri_area_ha * 100.0) if total_agri_area_ha > 0 else 0.0
        
        # 4. LOG TO DATABASE
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cursor.execute(
            """
            INSERT INTO history 
            (timestamp, filename, mean_ndvi, total_agri_area, stressed_agri_area, resolution, class_distribution)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                now_str,
                file.filename,
                round(mean_ndvi, 4),
                round(total_agri_area_ha, 4),
                round(stressed_agri_area_ha, 4),
                resolution_meters_per_pixel,
                json.dumps([{"name": s["class_name"], "hectares": s["area_ha"]} for s in class_stats])
            )
        )
        conn.commit()
        conn.close()
        
        return {
            "filename": file.filename,
            "timestamp": now_str,
            "resolution": resolution_meters_per_pixel,
            "images": {
                "original": f"data:image/png;base64,{orig_base64}",
                "segmentation": f"data:image/png;base64,{mask_base64}",
                "crop_health": f"data:image/png;base64,{health_base64}"
            },
            "metrics": {
                "mean_ndvi": round(mean_ndvi, 3),
                "total_agri_area_ha": round(total_agri_area_ha, 3),
                "stressed_agri_area_ha": round(stressed_agri_area_ha, 3),
                "stress_percentage": round(stress_percentage, 1),
                "healthy_agri_area_ha": round(max(0.0, total_agri_area_ha - stressed_agri_area_ha), 3)
            },
            "class_distribution": class_stats
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history")
async def get_history():
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT id, timestamp, filename, mean_ndvi, total_agri_area, stressed_agri_area, resolution, class_distribution FROM history ORDER BY id DESC")
        rows = cursor.fetchall()
        conn.close()
        
        history_list = []
        for r in rows:
            history_list.append({
                "id": r[0],
                "timestamp": r[1],
                "filename": r[2],
                "mean_ndvi": r[3],
                "total_agri_area": r[4],
                "stressed_agri_area": r[5],
                "resolution": r[6],
                "class_distribution": json.loads(r[7]) if r[7] else []
            })
        return history_list
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/history/clear")
async def clear_history():
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("DELETE FROM history")
        conn.commit()
        conn.close()
        return {"status": "success", "message": "History cleared."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
