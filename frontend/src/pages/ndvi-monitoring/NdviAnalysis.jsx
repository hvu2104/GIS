import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaLeaf } from "react-icons/fa";
import { 
  FiTrendingUp, FiLayers, FiAlertCircle, FiCalendar,
  FiMapPin, FiFilter, FiChevronLeft, FiChevronRight
} from "react-icons/fi";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  ComposedChart, Line
} from 'recharts';
import CustomDropdown from '../../components/CustomDropdown';

// Mock Data
const ndviTrendData = [
  { name: 'Tuần 1', current: 0.4, previous: 0.3 },
  { name: 'Tuần 2', current: 0.5, previous: 0.4 },
  { name: 'Tuần 3', current: 0.55, previous: 0.45 },
  { name: 'Tuần 4', current: 0.45, previous: 0.5 },
  { name: 'Tuần 5', current: 0.6, previous: 0.55 },
  { name: 'Hiện tại', current: 0.68, previous: 0.6 },
];

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};
const fadeUpItem = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

const NdviAnalysis = () => {
  const dateOptions = [
    { value: '7d', label: '7 Ngày qua' },
    { value: '30d', label: '30 Ngày qua (15 Th05 - 15 Th06)' },
    { value: 'this_month', label: 'Tháng này' },
    { value: 'last_month', label: 'Tháng trước' },
  ];
  const [dateRange, setDateRange] = useState(dateOptions[1]);

  return (
    <motion.div 
      className="flex-1 overflow-y-auto bg-slate-50/50 p-6 lg:p-10"
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}
    >
      <div className="max-w-[1200px] mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">Phân tích Chỉ số NDVI Chuyên sâu</h1>
            <p className="text-slate-500 font-medium">Báo cáo sức khỏe cây trồng theo thời gian thực dựa trên dữ liệu vệ tinh Sentinel-2.</p>
          </div>
          <div className="w-72 relative z-50">
            <CustomDropdown options={dateOptions} value={dateRange} onChange={setDateRange} icon={FiCalendar} align="right" />
          </div>
        </div>

        {/* 4 Stats Cards */}
        <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8" variants={staggerContainer} initial="hidden" animate="show">
          <motion.div variants={fadeUpItem} whileHover={{ y: -4 }} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden transition-all">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500"></div>
            <div className="flex justify-between items-start mb-3">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">NDVI Trung Bình</div>
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><FaLeaf size={16} /></div>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tighter">0.68</span>
              <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">Tốt</span>
            </div>
            <div className="text-sm text-slate-500 font-medium">Sức khỏe ổn định</div>
          </motion.div>
          
          <motion.div variants={fadeUpItem} whileHover={{ y: -4 }} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden transition-all">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-500"></div>
            <div className="flex justify-between items-start mb-3">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Tỷ lệ tăng trưởng</div>
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><FiTrendingUp size={16} /></div>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tighter">+5%</span>
              <span className="text-sm font-bold text-blue-600">↑</span>
            </div>
            <div className="text-sm text-slate-500 font-medium">So với tuần trước</div>
          </motion.div>

          <motion.div variants={fadeUpItem} whileHover={{ y: -4 }} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden transition-all">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-amber-400"></div>
            <div className="flex justify-between items-start mb-3">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Diện tích bao phủ</div>
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><FiLayers size={16} /></div>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tighter">250 <span className="text-lg font-bold">ha</span></span>
            </div>
            <div className="text-sm text-slate-500 font-medium">Tổng diện tích canh tác</div>
          </motion.div>

          <motion.div variants={fadeUpItem} whileHover={{ y: -4 }} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden transition-all">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500"></div>
            <div className="flex justify-between items-start mb-3">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Bất thường phát hiện</div>
              <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><FiAlertCircle size={16} /></div>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tighter">2</span>
            </div>
            <div className="text-sm text-rose-500 font-bold">Cần kiểm tra thực địa</div>
          </motion.div>
        </motion.div>

        {/* Charts Section */}
        <div className="flex flex-col lg:flex-row gap-6 mb-8 z-10 relative">
          <motion.div variants={fadeUpItem} initial="hidden" animate="show" className="flex-[2] bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">Biến động NDVI theo thời gian</h3>
              <div className="flex items-center gap-4 text-sm font-medium">
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span> Vụ mùa hiện tại</div>
                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span> Năm trước</div>
              </div>
            </div>
            <div className="h-72 relative">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={ndviTrendData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)'}}/>
                  <Bar dataKey="previous" barSize={16} fill="#e2e8f0" radius={[4,4,0,0]} />
                  <Line type="monotone" dataKey="current" stroke="#059669" strokeWidth={3.5} dot={{r: 5, fill: '#059669', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 7, strokeWidth: 0, fill: '#047857'}} />
                </ComposedChart>
              </ResponsiveContainer>
              <div className="absolute top-4 bottom-8 left-[65.5%] w-1.5 bg-emerald-800/90 rounded-full z-0 opacity-80 shadow-md"></div>
            </div>
          </motion.div>

          <motion.div variants={fadeUpItem} initial="hidden" animate="show" transition={{delay: 0.1}} className="flex-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Phân bổ sức khỏe cây trồng</h3>
            
            <div className="space-y-6 mb-8 flex-1">
              <div>
                <div className="flex justify-between text-sm font-bold mb-2">
                  <span className="text-emerald-700">Khỏe mạnh (NDVI &gt; 0.6)</span>
                  <span className="text-emerald-600">65%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{width: '65%'}}></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm font-bold mb-2">
                  <span className="text-amber-600">Cần theo dõi (0.4 - 0.6)</span>
                  <span className="text-amber-500">25%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full" style={{width: '25%'}}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold mb-2">
                  <span className="text-rose-600">Rủi ro cao (&lt; 0.4)</span>
                  <span className="text-rose-500">10%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{width: '10%'}}></div>
                </div>
              </div>
            </div>

            <div className="bg-sky-50 border border-sky-100 rounded-xl p-4 flex gap-3 items-start">
              <FiMapPin className="text-sky-600 shrink-0 mt-0.5" size={16} />
              <p className="text-sm font-medium text-sky-800 leading-relaxed">
                Khuyến nghị bón phân tăng cường cho <span className="font-bold">10% diện tích</span> phía Đông.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Table Section */}
        <motion.div variants={fadeUpItem} initial="hidden" animate="show" transition={{delay: 0.2}} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden relative z-0">
          <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white">
            <h3 className="text-lg font-bold text-slate-800">So sánh các Phân khu</h3>
            <button className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl py-2 px-4 text-sm font-semibold text-emerald-700 shadow-sm transition-all active:scale-95">
              <FiFilter size={14} /> Lọc dữ liệu
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                  <th className="py-4 px-6">Phân khu</th>
                  <th className="py-4 px-6 text-center">Chỉ số NDVI</th>
                  <th className="py-4 px-6">Tình trạng nước</th>
                  <th className="py-4 px-6 text-center">Trạng thái</th>
                  <th className="py-4 px-6">Hành động đề xuất</th>
                </tr>
              </thead>
              <tbody className="text-sm font-medium text-slate-700 divide-y divide-slate-100">
                <tr className="hover:bg-slate-50 transition-colors group cursor-pointer">
                  <td className="py-4 px-6 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 font-extrabold flex items-center justify-center text-sm shadow-sm group-hover:scale-105 transition-transform">A</span>
                    <span className="font-semibold text-slate-800">Phân khu A (Lúa nước)</span>
                  </td>
                  <td className="py-4 px-6 text-center font-bold text-slate-900">0.72</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span> Đầy đủ</div>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="inline-block bg-emerald-50 text-emerald-700 py-1.5 px-4 rounded-full text-xs font-bold border border-emerald-100/50">Khỏe mạnh</span>
                  </td>
                  <td className="py-4 px-6 text-slate-500">Tiếp tục duy trì chế độ</td>
                </tr>
                <tr className="hover:bg-slate-50 transition-colors group cursor-pointer">
                  <td className="py-4 px-6 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 font-extrabold flex items-center justify-center text-sm shadow-sm group-hover:scale-105 transition-transform">B</span>
                    <span className="font-semibold text-slate-800">Phân khu B (Ngô)</span>
                  </td>
                  <td className="py-4 px-6 text-center font-bold text-amber-600">0.54</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50"></span> Thiếu hụt nhẹ</div>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="inline-block bg-amber-50 text-amber-700 py-1.5 px-4 rounded-full text-xs font-bold border border-amber-100/50">Cảnh báo</span>
                  </td>
                  <td className="py-4 px-6 text-slate-600">Tăng cường tưới tiêu trong 24h</td>
                </tr>
                <tr className="hover:bg-slate-50 transition-colors group cursor-pointer">
                  <td className="py-4 px-6 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 font-extrabold flex items-center justify-center text-sm shadow-sm group-hover:scale-105 transition-transform">C</span>
                    <span className="font-semibold text-slate-800">Phân khu C (Hoa màu)</span>
                  </td>
                  <td className="py-4 px-6 text-center font-bold text-rose-600">0.38</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50"></span> Nghiêm trọng</div>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="inline-block bg-rose-50 text-rose-700 py-1.5 px-4 rounded-full text-xs font-bold border border-rose-100/50">Rủi ro cao</span>
                  </td>
                  <td className="py-4 px-6 text-rose-600 font-bold">Kiểm tra thực địa khẩn cấp</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/50">
            <span className="text-sm font-medium text-slate-500">Hiển thị <span className="font-bold text-slate-700">3</span> trên <span className="font-bold text-slate-700">12</span> phân khu</span>
            <div className="flex gap-2">
              <button className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-700 hover:border-slate-300 transition-all shadow-sm active:scale-95">
                <FiChevronLeft size={18} />
              </button>
              <button className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50 hover:text-slate-700 hover:border-slate-300 transition-all shadow-sm active:scale-95">
                <FiChevronRight size={18} />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default NdviAnalysis;
