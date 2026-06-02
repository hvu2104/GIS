import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Analysis() {
  const { uploadedImage, analysisResult } = useOutletContext();

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8 bg-white h-full custom-scrollbar">
      
      {/* Images Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-4">Ảnh gốc (RGB)</h3>
          <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm aspect-square relative bg-slate-100">
            {analysisResult?.images?.original ? (
              <img src={analysisResult.images.original} alt="Original RGB" className="w-full h-full object-cover" />
            ) : uploadedImage ? (
              <img src={uploadedImage.url} alt="Original RGB" className="w-full h-full object-cover grayscale opacity-50" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-medium">Chưa có dữ liệu</div>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-4">Sức khỏe cây trồng (NDVI)</h3>
          <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm aspect-square relative bg-slate-100">
            {analysisResult?.images?.crop_health ? (
              <img src={analysisResult.images.crop_health} alt="NDVI" className="w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-400 font-medium">Chưa có dữ liệu</div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Stats Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-slate-50 rounded-3xl border border-slate-100 p-6 lg:p-8 shadow-sm"
      >
        <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-8">Chỉ số đo đạc tổng quan</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          
          <div className="flex flex-col items-center justify-center text-center px-4 py-2 sm:py-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">NDVI Trung bình</span>
            <span className="text-3xl font-extrabold text-emerald-600 tracking-tight">
              {analysisResult?.metrics?.mean_ndvi !== undefined ? analysisResult.metrics.mean_ndvi : '0.000'}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center text-center px-4 py-2 sm:py-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Tổng đất trồng trọt</span>
            <span className="text-3xl font-extrabold text-slate-700 tracking-tight">
              {analysisResult?.metrics?.total_agri_area_ha !== undefined ? analysisResult.metrics.total_agri_area_ha : '0.00'} <span className="text-lg font-bold text-slate-500">ha</span>
            </span>
          </div>

          <div className="flex flex-col items-center justify-center text-center px-4 py-2 sm:py-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Diện tích khỏe mạnh</span>
            <span className="text-3xl font-extrabold text-blue-600 tracking-tight">
              {analysisResult?.metrics?.healthy_agri_area_ha !== undefined ? analysisResult.metrics.healthy_agri_area_ha : '0.00'} <span className="text-lg font-bold text-blue-400">ha</span>
            </span>
          </div>

          <div className="flex flex-col items-center justify-center text-center px-4 py-2 sm:py-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Khu vực suy thoái / bệnh</span>
            <span className="text-3xl font-extrabold text-rose-500 tracking-tight">
              {analysisResult?.metrics?.stressed_agri_area_ha !== undefined ? analysisResult.metrics.stressed_agri_area_ha : '0.00'} <span className="text-lg font-bold text-rose-400">ha</span>
            </span>
          </div>

        </div>
      </motion.div>
      
    </div>
  );
}
