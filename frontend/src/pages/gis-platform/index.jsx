import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiUploadCloud, FiActivity, FiAlertCircle } from "react-icons/fi";

const API_URL = "http://localhost:8000";

export default function GISPlatform() {
  const navigate = useNavigate();
  const [uploadedImage, setUploadedImage] = useState(null); // stores { file, url, name, size }
  const [resolution, setResolution] = useState(10);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setUploadedImage({
        file: file,
        url: imageUrl,
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2)
      });
      setAnalysisResult(null); // Reset previous result
      setError(null);
      // Go to dashboard if uploading new file
      navigate('/dashboard');
    }
  };

  const handleStartAnalysis = async () => {
    if (!uploadedImage || !uploadedImage.file) return;
    setIsAnalyzing(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('file', uploadedImage.file);
      // Backend expects resolution_meters_per_pixel as query parameter or form field depending on fastapi definition.
      // In main.py: resolution_meters_per_pixel: float = Query(...) 
      // This means we must pass it as a query parameter!
      
      const response = await axios.post(`${API_URL}/api/analyze?resolution_meters_per_pixel=${resolution}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setAnalysisResult(response.data);
      navigate('/analysis');
    } catch (err) {
      console.error("Lỗi khi phân tích ảnh:", err);
      setError(err.response?.data?.detail || err.message || "Đã xảy ra lỗi không xác định.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex-1 flex w-full p-6 gap-6 h-full overflow-hidden">
      
      {/* Left Sidebar: Data Source */}
      <aside className="w-[320px] flex-shrink-0 bg-white rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100 flex flex-col p-6 h-max">
        <h2 className="text-sm font-extrabold text-slate-700 uppercase tracking-wider mb-6">Nguồn dữ liệu vệ tinh</h2>
        
        {/* Upload Box */}
        <div 
          className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all group mb-6 relative overflow-hidden"
          onClick={() => document.getElementById('file-upload').click()}
        >
          {!uploadedImage ? (
            <>
              <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-3 group-hover:bg-blue-100 group-hover:scale-110 transition-all shadow-sm">
                <FiUploadCloud size={24} className="text-blue-500" />
              </div>
              <p className="text-sm text-slate-500 font-medium text-center group-hover:text-blue-600 transition-colors">Nhấn để tải lên ảnh vệ tinh</p>
            </>
          ) : (
            <div className="flex flex-col items-center w-full">
              <FiUploadCloud size={28} className="text-blue-600 mb-3" />
              <p className="text-[13px] font-bold text-slate-800 text-center truncate w-full px-4">{uploadedImage.name}</p>
              <p className="text-xs font-medium text-slate-400 mt-1">{uploadedImage.size} MB</p>
            </div>
          )}
          <input type="file" id="file-upload" className="hidden" accept="image/*" onChange={handleImageUpload} />
        </div>

        {/* Resolution Slider */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Độ phân giải</span>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{resolution} m/px</span>
          </div>
          <input 
            type="range" 
            min="1" max="30" step="0.5"
            value={resolution} 
            onChange={(e) => setResolution(e.target.value)}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>
        
        {/* Error message */}
        {error && (
          <div className="mb-4 bg-rose-50 text-rose-600 text-xs font-semibold p-3 rounded-xl border border-rose-100 flex items-start gap-2">
            <FiAlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Analyze Button */}
        <button 
          onClick={handleStartAnalysis}
          disabled={!uploadedImage || isAnalyzing}
          className={`w-full py-3.5 rounded-2xl text-sm font-bold shadow-lg flex items-center justify-center gap-2 transition-all ${!uploadedImage ? 'bg-slate-100 text-slate-400 shadow-none cursor-not-allowed' : 'bg-[#1e3a8a] hover:bg-blue-800 text-white shadow-blue-900/20 active:scale-[0.98]'}`}
        >
          {isAnalyzing ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Đang phân tích AI...
            </div>
          ) : (
            <>
              <FiActivity size={18} /> BẮT ĐẦU PHÂN TÍCH
            </>
          )}
        </button>
      </aside>

      {/* Main Right Content */}
      <div className="flex-1 bg-white rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden relative flex flex-col">
        <Outlet context={{ uploadedImage, resolution, isAnalyzing, analysisResult }} />
      </div>

    </div>
  );
}
