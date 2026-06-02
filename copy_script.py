import shutil
import os

source_dir = r"f:\Python Programming\GIS\hthien"
dest_dir = r"f:\Python Programming\GIS\frontend"

# Copy configs
shutil.copy2(os.path.join(source_dir, "vite.config.js"), os.path.join(dest_dir, "vite.config.js"))
shutil.copy2(os.path.join(source_dir, "eslint.config.js"), os.path.join(dest_dir, "eslint.config.js"))
shutil.copy2(os.path.join(source_dir, "index.html"), os.path.join(dest_dir, "index.html"))

# Copy src files
src_source = os.path.join(source_dir, "src")
src_dest = os.path.join(dest_dir, "src")

# Files to copy from src
files_to_copy = ["App.jsx", "App.css", "index.css", "main.jsx"]
for f in files_to_copy:
    shutil.copy2(os.path.join(src_source, f), os.path.join(src_dest, f))

# Copy assets dir
assets_source = os.path.join(src_source, "assets")
assets_dest = os.path.join(src_dest, "assets")
if os.path.exists(assets_dest):
    shutil.rmtree(assets_dest)
shutil.copytree(assets_source, assets_dest)

print("Files copied successfully.")
