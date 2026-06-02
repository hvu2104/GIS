import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { FiRefreshCw, FiTrash2 } from "react-icons/fi";

const API_URL = "http://localhost:8000";

export default function History() {
  const [historyData, setHistoryData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/history`);
      setHistoryData(response.data);
    } catch (error) {
      console.error("Lỗi khi tải lịch sử:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleClearHistory = async () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử phân tích không?")) {
      try {
        await axios.post(`${API_URL}/api/history/clear`);
        setHistoryData([]);
      } catch (error) {
        console.error("Lỗi khi xóa lịch sử:", error);
        alert("Không thể xóa lịch sử. Vui lòng thử lại.");
      }
    }
  };

  return (
    <div className="flex-1 p-6 lg:p-8 bg-white h-full overflow-y-auto custom-scrollbar">
      
      <motion.div 
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="flex justify-between items-start mb-8"
      >
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 mb-1">Nhật ký phân tích</h2>
          <p className="text-xs text-slate-500 font-medium">Bản ghi chụp quét lưu trữ trong SQLite</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={fetchHistory}
            className="px-4 py-1.5 rounded-full border border-slate-200 text-slate-600 text-[11px] font-bold hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-1.5 active:scale-95"
          >
            <FiRefreshCw size={12} className={isLoading ? "animate-spin" : ""} /> Làm mới
          </button>
          <button 
            onClick={handleClearHistory}
            className="px-4 py-1.5 rounded-full border border-rose-300 text-rose-600 text-[11px] font-bold hover:bg-rose-50 transition-colors shadow-sm flex items-center gap-1.5 active:scale-95"
          >
            <FiTrash2 size={12} /> Xóa lịch sử
          </button>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.1 }}
        className="w-full overflow-x-auto"
      >
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              <th className="py-3 px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Thời gian</th>
              <th className="py-3 px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Tên tệp</th>
              <th className="py-3 px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">NDVI TB</th>
              <th className="py-3 px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">Trồng trọt</th>
              <th className="py-3 px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider text-right">Tỷ lệ bệnh</th>
            </tr>
          </thead>
          <tbody className="text-sm font-semibold divide-y divide-slate-50">
            {isLoading ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-400 text-sm">Đang tải dữ liệu...</td>
              </tr>
            ) : historyData.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-400 text-sm">Chưa có lịch sử phân tích nào.</td>
              </tr>
            ) : (
              historyData.map((row) => {
                const totalArea = row.total_agri_area || 0;
                const diseaseArea = row.stressed_agri_area || 0;
                const diseaseRatio = totalArea > 0 ? (diseaseArea / totalArea) * 100 : 0;
                const isHighDisease = diseaseRatio > 25; // Mark as red if > 25%

                return (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="py-3.5 px-4 text-slate-600 font-medium">{row.timestamp}</td>
                    <td className="py-3.5 px-4 text-slate-800">{row.filename}</td>
                    <td className="py-3.5 px-4 text-center text-emerald-600">{row.mean_ndvi?.toFixed(3)}</td>
                    <td className="py-3.5 px-4 text-center text-slate-700">{totalArea.toFixed(2)} ha</td>
                    <td className={`py-3.5 px-4 text-right ${isHighDisease ? 'text-rose-500 font-bold' : 'text-emerald-600'}`}>
                      {diseaseRatio.toFixed(1)}%
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </motion.div>

    </div>
  );
}
