import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiMap, FiActivity, FiPlus, FiShare2, FiCalendar, 
  FiTarget, FiFileText, FiUploadCloud, FiCheckCircle, FiAlertTriangle 
} from "react-icons/fi";
import { BarChart, Bar, XAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';
import CustomDropdown from '../../components/CustomDropdown';
import LayerToggle from '../../components/LayerToggle';
import NdviAnalysis from './NdviAnalysis';

const barChartData = [
  { name: '01/10', uv: 0.60 },
  { name: '', uv: 0.62 },
  { name: '15/10', uv: 0.58 },
  { name: '', uv: 0.65 },
  { name: '', uv: 0.67 },
  { name: '30/10', uv: 0.64 },
];

const pageVariants = {
  initial: { opacity: 0, y: 15 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -15 }
};
const pageTransition = { type: "tween", ease: "anticipate", duration: 0.4 };

const handleDownloadReport = (title = "Bao_Cao_NDVI") => {
  const content = `BÁO CÁO PHÂN TÍCH CHỈ SỐ NDVI\n\nNền tảng: AgriScan\nNgày xuất: ${new Date().toLocaleString('vi-VN')}\nKhu vực: ${title}\n\nĐây là báo cáo mô phỏng được tạo tự động bởi hệ thống AgriScan.\nChi tiết các chỉ số NDVI, tình trạng độ ẩm và cảnh báo sâu bệnh được lưu trữ trên nền tảng đám mây.\n\nKết quả chi tiết:\n- NDVI Trung bình: Tốt (>0.6)\n- Tình trạng nước: Ổn định\n- Diện tích bao phủ: 100% diện tích phân tích.`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.replace(/\s+/g, '_')}_${new Date().getTime()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export default function NdviMonitoring() {
  const [activeSubTab, setActiveSubTab] = useState('overview'); 
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadState, setUploadState] = useState('idle'); // idle, analyzing, done
  const [uploadedImage, setUploadedImage] = useState(null);

  // Filter States for Overview Left Sidebar
  const regionOptions = [
    { value: 'mekong', label: 'Đồng bằng Sông Cửu Long' },
    { value: 'taynguyen', label: 'Tây Nguyên' },
    { value: 'dongnambo', label: 'Đông Nam Bộ' }
  ];
  const dateOptions = [
    { value: 'latest', label: 'Mới nhất (15/10/2023)' },
    { value: '10/2023', label: 'Tháng 10/2023' },
    { value: '09/2023', label: 'Tháng 09/2023' },
    { value: '08/2023', label: 'Tháng 08/2023' },
  ];
  const [selectedRegion, setSelectedRegion] = useState(regionOptions[0]);
  const [selectedDate, setSelectedDate] = useState(dateOptions[0]);

  // Layer states for the Dashboard Overview map
  const [overviewLayers, setOverviewLayers] = useState({
    rgb: false,
    ndvi: true,
    stress: true
  });

  // Layer states for the Modal's Analyzed Image
  const [modalLayers, setModalLayers] = useState({
    rgb: false,
    ndvi: true,
    stress: true
  });

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setUploadedImage(imageUrl);
      setUploadState('idle'); // ready to analyze
      // reset modal layers
      setModalLayers({ rgb: false, ndvi: true, stress: true });
    }
  };

  const simulateAnalysis = () => {
    setUploadState('analyzing');
    setTimeout(() => {
      setUploadState('done');
    }, 2500); // 2.5s analysis time
  };

  const closeUploadModal = () => {
    setIsUploadModalOpen(false);
    setTimeout(() => {
      setUploadState('idle');
      setUploadedImage(null);
    }, 300); // clear state after animation
  };

  return (
    <motion.div 
      className="flex-1 flex overflow-hidden bg-slate-50 h-full"
      initial="initial" animate="in" exit="out" variants={pageVariants} transition={pageTransition}
    >
      {/* Secondary Sidebar */}
      <aside className="w-[240px] border-r border-slate-200 flex flex-col justify-between flex-shrink-0 z-10 bg-white/60 backdrop-blur-xl h-full">
        <div>
          <nav className="p-4 space-y-1.5 mt-2">
            <button 
              onClick={() => setActiveSubTab('overview')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${activeSubTab === 'overview' ? 'bg-emerald-50/80 text-[#0f5c3d] shadow-sm border border-emerald-100/50' : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'}`}
            >
              <FiMap className={activeSubTab === 'overview' ? 'text-[#0f5c3d]' : 'text-slate-400'} size={18} /> Tổng quan Đồng ruộng
            </button>
            <button 
              onClick={() => setActiveSubTab('analysis')} 
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all ${activeSubTab === 'analysis' ? 'bg-emerald-50/80 text-[#0f5c3d] shadow-sm border border-emerald-100/50' : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'}`}
            >
              <FiActivity className={activeSubTab === 'analysis' ? 'text-[#0f5c3d]' : 'text-slate-400'} size={18} /> Phân tích NDVI
            </button>
          </nav>
        </div>
        <div className="p-4 space-y-4 mb-2">
          <button 
            onClick={() => setIsUploadModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#0f5c3d] to-emerald-700 hover:from-emerald-800 hover:to-emerald-700 text-white py-3 rounded-xl text-sm font-bold shadow-md shadow-emerald-900/20 transition-all active:scale-[0.98]"
          >
            <FiPlus size={16} /> Thêm Khu vực Canh tác
          </button>
        </div>
      </aside>

      {/* Main Area based on sub-tab */}
      <AnimatePresence mode="wait">
        {activeSubTab === 'overview' && (
          <motion.div 
            key="overview"
            className="flex-1 flex overflow-hidden"
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.3 }}
          >
            {/* Control Panel */}
            <div className="w-[260px] border-r border-slate-200 p-5 overflow-y-auto bg-white shrink-0 z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Khu vực canh tác</label>
                  <CustomDropdown options={regionOptions} value={selectedRegion} onChange={setSelectedRegion} />
                </div>
                
                <button className="w-full border border-slate-200 rounded-xl py-2.5 px-3 flex items-center justify-center gap-2 text-[13px] text-slate-700 font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-[0.98] shadow-sm">
                  <FiShare2 className="text-slate-400" size={16} /> Công cụ vẽ khoanh vùng
                </button>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Thời gian ảnh vệ tinh</label>
                  <CustomDropdown options={dateOptions} value={selectedDate} onChange={setSelectedDate} icon={FiCalendar} />
                </div>
                
                <hr className="border-slate-100" />
                
                <div>
                  <h3 className="font-extrabold text-slate-800 mb-4 text-base">Lớp bản đồ</h3>
                  <div className="space-y-1">
                    <LayerToggle 
                      label="Ảnh màu thực" 
                      checked={overviewLayers.rgb} 
                      onChange={() => setOverviewLayers(prev => ({...prev, rgb: !prev.rgb}))} 
                    />
                    <LayerToggle 
                      label="Bản đồ nhiệt NDVI" 
                      checked={overviewLayers.ndvi} 
                      onChange={() => setOverviewLayers(prev => ({...prev, ndvi: !prev.ndvi}))} 
                    />
                    <LayerToggle 
                      label="Phân vùng stress (AI)" 
                      checked={overviewLayers.stress} 
                      onChange={() => setOverviewLayers(prev => ({...prev, stress: !prev.stress}))} 
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Map Area */}
            <div className="flex-1 relative bg-emerald-50 overflow-hidden z-0">
              <motion.div 
                className={`absolute inset-0 bg-cover bg-center transition-all duration-1000 ${overviewLayers.ndvi ? 'grayscale contrast-125' : 'contrast-110 saturate-120'}`}
                style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=2070&auto=format&fit=crop")'}}
                initial={{ scale: 1.05 }} animate={{ scale: 1 }} transition={{ duration: 1.5, ease: "easeOut" }}
              >
                {/* Overlay layer based on NDVI toggle */}
                <AnimatePresence>
                  {overviewLayers.ndvi && (
                    <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} transition={{duration: 0.5}} className="absolute inset-0 bg-gradient-to-br from-emerald-500/30 via-amber-500/20 to-emerald-700/40 mix-blend-overlay"></motion.div>
                  )}
                </AnimatePresence>
                
                {/* Stress Hotspots layer */}
                <AnimatePresence>
                  {overviewLayers.stress && (
                    <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} transition={{duration: 0.5}} className="absolute inset-0">
                       <div className="absolute top-[30%] left-[40%] w-64 h-64 bg-rose-500/30 blur-[60px] rounded-full mix-blend-multiply"></div>
                       <div className="absolute top-[40%] left-[60%] w-48 h-48 bg-amber-500/30 blur-[50px] rounded-full mix-blend-multiply"></div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
              
              <div className="absolute top-6 right-6 flex flex-col gap-3">
                <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg border border-white/50 flex flex-col overflow-hidden">
                  <button className="p-2.5 text-slate-700 hover:bg-slate-100 transition-colors border-b border-slate-100 active:bg-slate-200"><span className="text-xl leading-none font-medium">+</span></button>
                  <button className="p-2.5 text-slate-700 hover:bg-slate-100 transition-colors active:bg-slate-200"><span className="text-xl leading-none font-medium">−</span></button>
                </div>
                <button className="bg-white/90 backdrop-blur-sm p-3 rounded-xl shadow-lg border border-white/50 text-slate-700 hover:bg-slate-100 transition-colors active:scale-95">
                  <FiTarget size={18} />
                </button>
              </div>

              <motion.div 
                className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl shadow-emerald-900/10 border border-white p-1 w-64 z-10"
                initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.3 }}
              >
                <div className="bg-slate-50/50 rounded-xl overflow-hidden">
                  <div className="p-3.5 border-b border-slate-100/80 flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center"><FiMap className="text-emerald-600" size={12} /></div>
                    <span className="text-sm font-bold text-slate-800">Điểm đo #1042</span>
                  </div>
                  <div className="p-4 text-[13px] text-slate-600 space-y-3">
                    <div className="flex justify-between items-center"><span className="text-slate-400 font-medium">Tọa độ:</span><span className="font-mono text-slate-700">10.762° N, 106.660° E</span></div>
                    <div className="flex justify-between items-center"><span className="text-slate-400 font-medium">NDVI:</span><span className="font-bold text-emerald-600 text-sm">0.72</span></div>
                    <div className="flex justify-between items-center"><span className="text-slate-400 font-medium">Tình trạng:</span><span className="bg-emerald-100/80 text-emerald-700 py-1 px-2.5 rounded-md text-[11px] font-bold tracking-wide">Khỏe mạnh</span></div>
                  </div>
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white transform rotate-45 border-r border-b border-slate-100"></div>
              </motion.div>

              <motion.div 
                className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl px-6 py-4 rounded-2xl shadow-xl shadow-slate-900/5 border border-white w-80"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              >
                <div className="flex justify-between text-[11px] font-bold text-slate-400 mb-2 tracking-wide uppercase">
                  <span>Stress (-1.0)</span><span className="text-slate-700">Chỉ số NDVI</span><span>Khỏe (1.0)</span>
                </div>
                <div className="h-3 w-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500 shadow-inner"></div>
              </motion.div>
            </div>

            {/* Analytics Sidebar */}
            <div className="w-[340px] border-l border-slate-200 bg-white p-6 overflow-y-auto flex-shrink-0 z-10 shadow-[-4px_0_24px_rgba(0,0,0,0.02)]">
              <h2 className="font-extrabold text-slate-800 text-lg mb-6 tracking-tight">Phân tích & Thống kê</h2>
              
              <div className="space-y-4 mb-8">
                <motion.div whileHover={{ y: -2 }} className="border border-emerald-100 bg-emerald-50/50 rounded-2xl p-5 relative overflow-hidden shadow-sm transition-all cursor-default">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 mb-2 uppercase tracking-wide">
                    <div className="p-1 bg-emerald-100 rounded-md"><FiActivity size={14} /></div> NDVI Trung Bình
                  </div>
                  <div className="flex items-end gap-3">
                    <span className="text-4xl font-extrabold text-slate-900 tracking-tighter">0.65</span>
                    <span className="text-sm font-bold text-emerald-600 flex items-center bg-emerald-100/50 px-2 py-0.5 rounded-md mb-1">↑ 0.02</span>
                  </div>
                </motion.div>
                <div className="grid grid-cols-2 gap-4">
                  <motion.div whileHover={{ y: -2 }} className="border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-emerald-200 transition-colors">
                    <div className="text-[11px] font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Diện tích khỏe</div>
                    <div className="text-xl font-extrabold text-emerald-600 tracking-tight">120 <span className="text-sm font-semibold">ha</span></div>
                  </motion.div>
                  <motion.div whileHover={{ y: -2 }} className="border border-slate-200 rounded-2xl p-4 shadow-sm hover:border-rose-200 transition-colors">
                    <div className="text-[11px] font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Diện tích stress</div>
                    <div className="text-xl font-extrabold text-rose-600 tracking-tight">15 <span className="text-sm font-semibold">ha</span></div>
                  </motion.div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-2xl p-5 mb-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-5">Tỷ lệ phân vùng NDVI</h3>
                <div className="flex items-center gap-6">
                  <div className="relative w-28 h-28 shrink-0">
                    <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90 drop-shadow-sm">
                      <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4.5" />
                      <path className="text-rose-500" strokeDasharray="15, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
                      <path className="text-amber-400" strokeDasharray="10, 100" strokeDashoffset="-15" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
                      <path className="text-emerald-500" strokeDasharray="75, 100" strokeDashoffset="-25" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center flex-col"><span className="text-2xl font-extrabold text-slate-800 tracking-tight">75%</span></div>
                  </div>
                  <div className="space-y-3 text-sm font-medium">
                    <div className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span><span className="text-slate-600">Khỏe (75%)</span></div>
                    <div className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50"></span><span className="text-slate-600">Cảnh báo (10%)</span></div>
                    <div className="flex items-center gap-2.5"><span className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50"></span><span className="text-slate-600">Stress (15%)</span></div>
                  </div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-2xl p-5 mb-8 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-5">Biến động NDVI (30 ngày)</h3>
                <div className="h-36">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 500 }} dy={10} />
                      <RechartsTooltip cursor={{fill: '#f1f5f9'}} contentStyle={{fontSize: '13px', borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)', fontWeight: 600}}/>
                      <Bar dataKey="uv" radius={[4, 4, 0, 0]}>{barChartData.map((entry, index) => <Cell key={`cell-${index}`} fill="#a7f3d0" className="hover:fill-emerald-400 transition-all duration-300" />)}</Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <button 
                onClick={() => handleDownloadReport("Bao_Cao_Tong_Quan_NDVI")}
                className="w-full flex items-center justify-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-xl text-sm font-bold shadow-lg shadow-slate-900/20 transition-all active:scale-[0.98]"
              >
                <FiFileText size={18} /> Xuất Báo Cáo (PDF)
              </button>
            </div>
          </motion.div>
        )}
        
        {/* Render Sub-tabs content */}
        {activeSubTab === 'analysis' && <NdviAnalysis key="analysis" />}
      </AnimatePresence>

      {/* Upload Image & Analysis Modal */}
      <AnimatePresence>
        {isUploadModalOpen && (
          <motion.div 
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div 
              className={`bg-white rounded-3xl shadow-2xl w-full overflow-hidden flex flex-col border border-white transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${uploadState === 'done' ? 'max-w-5xl' : 'max-w-2xl'}`}
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} 
            >
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
                <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">
                  {uploadState === 'done' ? 'Kết quả Phân tích Vệ tinh & AI' : 'Thêm Khu vực Canh tác Mới'}
                </h2>
                <button onClick={closeUploadModal} className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors shadow-sm">
                  ✕
                </button>
              </div>

              <div className="bg-white flex flex-col lg:flex-row h-full">
                {/* Left Side: Upload Zone or Analyzed Image */}
                <div className={`p-8 flex-1 ${uploadState === 'done' ? 'border-r border-slate-100 bg-slate-50/30' : ''}`}>
                  {!uploadedImage && (
                    <div 
                      className="border-2 border-dashed border-slate-300 rounded-3xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-[#0f5c3d] hover:bg-emerald-50/50 transition-all group"
                      onClick={() => document.getElementById('file-upload').click()}
                    >
                      <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center mb-5 group-hover:bg-emerald-100 group-hover:scale-110 transition-all shadow-sm">
                        <FiUploadCloud size={32} className="text-slate-400 group-hover:text-emerald-600 transition-colors" />
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-700 mb-2 group-hover:text-emerald-800">Tải ảnh bản đồ hoặc ảnh drone lên</h3>
                      <p className="text-sm text-slate-500 font-medium text-center">Nhấn vào đây để chọn tệp từ máy tính.<br/>Hỗ trợ định dạng JPG, PNG, TIFF.</p>
                      <input type="file" id="file-upload" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </div>
                  )}

                  {uploadedImage && (
                    <div className={`w-full relative rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100 ${uploadState === 'done' ? 'h-[500px]' : 'h-72'}`}>
                      <img 
                        src={uploadedImage} 
                        alt="Uploaded map" 
                        className={`w-full h-full object-cover transition-all duration-700 ease-in-out ${uploadState === 'done' && modalLayers.ndvi ? 'grayscale contrast-125' : 'contrast-110 saturate-110'}`} 
                      />
                      
                      {uploadState === 'analyzing' && (
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm flex flex-col items-center justify-center">
                          <div className="relative w-24 h-24 mb-6">
                            <motion.div className="absolute inset-0 border-4 border-emerald-500/30 rounded-full" />
                            <motion.div 
                              className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent"
                              animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <FiActivity className="text-emerald-400 animate-pulse" size={32} />
                            </div>
                          </div>
                          <motion.div 
                            className="text-white font-bold text-lg tracking-wide"
                            animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}
                          >
                            Hệ thống AI đang quét hình ảnh...
                          </motion.div>
                          <div className="text-emerald-100/70 text-sm mt-2 font-medium">Mô hình ResNet-50 / Phân tích phổ đa kênh</div>
                        </div>
                      )}
                      {uploadState === 'done' && (
                        <motion.div initial={{opacity: 0}} animate={{opacity: 1}} transition={{duration: 1}} className="absolute inset-0">
                          {modalLayers.ndvi && <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/40 via-amber-500/30 to-emerald-700/50 mix-blend-overlay"></div>}
                          {modalLayers.stress && (
                            <>
                              <div className="absolute top-[20%] left-[30%] w-48 h-48 bg-rose-500/40 blur-[40px] rounded-full mix-blend-multiply"></div>
                              <div className="absolute top-[60%] left-[70%] w-32 h-32 bg-amber-500/40 blur-[30px] rounded-full mix-blend-multiply"></div>
                              
                              {/* Highlight boxes */}
                              <motion.div initial={{scale: 0.8, opacity: 0}} animate={{scale: 1, opacity: 1}} transition={{delay: 0.5}} className="absolute top-[25%] left-[35%] w-24 h-24 border-2 border-rose-400 rounded-lg bg-rose-500/10 flex items-center justify-center group cursor-help">
                                <div className="absolute -top-3 -right-3 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md">!</div>
                                <div className="hidden group-hover:block absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs py-1.5 px-3 rounded-lg w-max shadow-xl z-10 whitespace-nowrap">Nấm lá phát hiện (AI confidence: 92%)</div>
                              </motion.div>
                            </>
                          )}
                        </motion.div>
                      )}
                    </div>
                  )}

                  {uploadState === 'idle' && uploadedImage && (
                    <div className="mt-6 flex gap-3">
                      <button onClick={closeUploadModal} className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors">Hủy</button>
                      <button onClick={simulateAnalysis} className="flex-[2] py-3.5 bg-gradient-to-r from-emerald-600 to-[#0f5c3d] hover:from-emerald-500 hover:to-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-900/20 flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5">
                        <FiActivity size={18} /> Phân tích AI ngay
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Side: Analysis Results */}
                {uploadState === 'done' && (
                  <motion.div 
                    className="w-[380px] p-8 overflow-y-auto"
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                        <FiCheckCircle size={20} />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-lg">Hoàn tất phân tích</h3>
                        <p className="text-xs text-slate-500 font-medium">Model: AgriNet-v2.4 (Độ tin cậy: 94%)</p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Tùy chỉnh Lớp hiển thị</h4>
                        <div className="space-y-1">
                          <LayerToggle label="Ảnh gốc RGB" checked={modalLayers.rgb} onChange={() => setModalLayers(prev => ({...prev, rgb: !prev.rgb}))} />
                          <LayerToggle label="Bản đồ nhiệt NDVI" checked={modalLayers.ndvi} onChange={() => setModalLayers(prev => ({...prev, ndvi: !prev.ndvi}))} />
                          <LayerToggle label="Đánh dấu khu vực bệnh" checked={modalLayers.stress} onChange={() => setModalLayers(prev => ({...prev, stress: !prev.stress}))} />
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2"><FiAlertTriangle className="text-amber-500"/> Phát hiện bất thường</h4>
                        <div className="space-y-3">
                          <div className="bg-rose-50 border border-rose-100 rounded-xl p-3.5 flex gap-3">
                            <div className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0"></div>
                            <div>
                              <div className="font-bold text-rose-800 text-sm mb-1">Nhiễm nấm lá (Đông Bắc)</div>
                              <div className="text-xs text-rose-600/80 mb-2 font-medium">Diện tích ảnh hưởng: ~2.4 ha. Mức độ lây lan nhanh.</div>
                              <button className="text-xs font-bold bg-white text-rose-700 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-100 transition-colors">Xem giải pháp</button>
                            </div>
                          </div>
                          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3.5 flex gap-3">
                            <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0"></div>
                            <div>
                              <div className="font-bold text-amber-800 text-sm mb-1">Cảnh báo hạn (Tây Nam)</div>
                              <div className="text-xs text-amber-600/80 mb-2 font-medium">NDVI suy giảm nhẹ. Độ ẩm đất &lt; 30%.</div>
                              <button className="text-xs font-bold bg-white text-amber-700 px-3 py-1.5 rounded-lg border border-amber-200 hover:bg-amber-100 transition-colors">Lên lịch tưới</button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-100">
                        <button className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2 transition-all">
                          <FiFileText size={16} /> Lưu Báo Cáo Phân Tích
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
