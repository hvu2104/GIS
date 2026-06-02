import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiImage } from "react-icons/fi";

export default function Dashboard() {
  const { uploadedImage } = useOutletContext();

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50/30">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="flex flex-col items-center max-w-md text-center"
      >
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6 shadow-sm">
          <FiImage size={32} className="text-blue-300" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-800 mb-3">Chưa có dữ liệu phân tích</h2>
        <p className="text-sm font-medium text-slate-500 leading-relaxed">
          {uploadedImage 
            ? "Bạn đã chọn ảnh. Nhấn nút BẮT ĐẦU PHÂN TÍCH ở cột trái để hệ thống xử lý." 
            : "Vui lòng tải lên ảnh vệ tinh ở cột bên trái để hệ thống đánh giá sức khỏe cây trồng."}
        </p>
      </motion.div>
    </div>
  );
}
