import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LayoutDashboard, 
  Activity, 
  History, 
  UploadCloud, 
  Sliders, 
  Trash2, 
  FileText, 
  AlertTriangle, 
  CheckCircle,
  TrendingUp,
  MapPin,
  RefreshCw,
  Info,
  Compass,
  User,
  Settings,
  HelpCircle,
  ChevronRight,
  Database,
  Satellite
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  Cell,
  PieChart,
  Pie
} from 'recharts';

const API_BASE = 'http://localhost:8000/api';

const LABELS = [
  { name: 'Nền đất / Chưa phân loại', color: '#3C4043', desc: 'Bề mặt đất trống, đá hoặc chưa phân loại' },
  { name: 'Đất công nghiệp', color: '#70757A', desc: 'Nhà máy, kho bãi, khu chế xuất' },
  { name: 'Đô thị / Khu dân cư cao tầng', color: '#D93025', desc: 'Thành phố, khu thương mại & cao ốc' },
  { name: 'Khu dân cư nông thôn', color: '#F29900', desc: 'Làng mạc, nhà ở thưa thớt ở nông thôn' },
  { name: 'Đất giao thông', color: '#1A73E8', desc: 'Sân bay, đường sắt, đường quốc lộ' },
  { name: 'Đất trồng lúa', color: '#1E40AF', desc: 'Cánh đồng lúa nước và đất ngập nước' },
  { name: 'Đất nông nghiệp / Hoa màu', color: '#3B82F6', desc: 'Đất trồng cây hoa màu khô & cây công nghiệp ngắn ngày' },
  { name: 'Đất vườn', color: '#81C995', desc: 'Vườn cây ăn quả, công viên cảnh quan' },
  { name: 'Rừng cây thân gỗ', color: '#1B5E20', desc: 'Rừng rậm nhiệt đới, rừng phòng hộ' },
  { name: 'Đất cây bụi', color: '#388E3C', desc: 'Cây bụi thấp, thảm thực vật thấp' },
  { name: 'Đồng cỏ tự nhiên', color: '#A3BFAB', desc: 'Thảo nguyên, đồng cỏ hoang tự nhiên' },
  { name: 'Đồng cỏ nhân tạo', color: '#C8E6C9', desc: 'Sân golf, bãi cỏ đô thị được chăm sóc' },
  { name: 'Sông / Hồ', color: '#174EA6', desc: 'Sông ngòi, hồ nước tự nhiên lớn' },
  { name: 'Ao / Hồ nhỏ', color: '#185ABC', desc: 'Ao nuôi trồng thủy sản, kênh rạch nhỏ' }
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [resolution, setResolution] = useState(10);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [hoveredClassIndex, setHoveredClassIndex] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Tasks list for Column 4
  const [tasks, setTasks] = useState([
    { id: 1, text: "Khởi tạo model MobileNet U-Net", checked: true },
    { id: 2, text: "Đồng bộ hóa tọa độ vệ tinh Sentinel", checked: true },
    { id: 3, text: "Kiểm tra sai số chỉ số NDVI (< 0.05)", checked: false },
    { id: 4, text: "Tải dữ liệu swath Đồng bằng Sông Hồng", checked: false },
    { id: 5, text: "Cấu hình xuất báo cáo tự động (PDF)", checked: false }
  ]);

  const [loadingStep, setLoadingStep] = useState(0);
  const loadingSteps = [
    "Đang tải ảnh vệ tinh độ phân giải cao lên máy chủ...",
    "Đang chuẩn bị kích thước ảnh đầu vào model (256x256x3)...",
    "Đang chạy mô hình phân đoạn AI U-Net MobileNet...",
    "Đang trích xuất kênh màu Red-Green để tính toán chỉ số NDVI...",
    "Đang lọc vùng đất trồng lúa và hoa màu mục tiêu...",
    "Đang lập bản đồ phân tích stress và sâu bệnh thực vật...",
    "Đang lưu thông số phân tích vào cơ sở dữ liệu SQLite..."
  ];

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    let timer;
    if (isAnalyzing) {
      setLoadingStep(0);
      const interval = 2200; // ms
      timer = setInterval(() => {
        setLoadingStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
      }, interval);
    }
    return () => clearInterval(timer);
  }, [isAnalyzing]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API_BASE}/history`);
      setHistoryData(res.data);
    } catch (err) {
      console.error("Lỗi khi tải lịch sử:", err);
    }
  };

  const clearHistory = async () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử phân tích trong SQLite không?")) {
      try {
        await axios.post(`${API_BASE}/history/clear`);
        setHistoryData([]);
        alert("Đã xóa lịch sử thành công.");
      } catch (err) {
        console.error("Lỗi khi xóa lịch sử:", err);
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const validExtensions = ['png', 'jpg', 'jpeg', 'tif', 'tiff'];
      const fileExt = file.name.split('.').pop().toLowerCase();
      if (validExtensions.includes(fileExt)) {
        setSelectedFile(file);
        setErrorMsg('');
      } else {
        setErrorMsg('Định dạng tệp không hỗ trợ. Vui lòng tải lên ảnh PNG, JPG hoặc TIF.');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setErrorMsg('');
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    setErrorMsg('');
    
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await axios.post(
        `${API_BASE}/analyze?resolution_meters_per_pixel=${resolution}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      setAnalysisResult(res.data);
      fetchHistory(); 
      setActiveTab('analysis'); 
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.detail || 'Đã xảy ra lỗi trong quá trình xử lý ảnh.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, checked: !t.checked } : t));
  };

  const totalAnalyzed = historyData.length;
  const avgNDVI = totalAnalyzed > 0 
    ? (historyData.reduce((acc, curr) => acc + curr.mean_ndvi, 0) / totalAnalyzed).toFixed(3)
    : '0.000';
  const totalAgriArea = totalAnalyzed > 0 
    ? historyData.reduce((acc, curr) => acc + curr.total_agri_area, 0).toFixed(2)
    : '0.00';
  const recentStressPct = historyData.length > 0 
    ? ((historyData[0].stressed_agri_area / historyData[0].total_agri_area) * 100).toFixed(1)
    : '0.0';

  const reversedHistory = [...historyData].reverse();
  const ndviTrendData = reversedHistory.map((item, idx) => ({
    name: `Lần #${idx + 1}`,
    ndvi: item.mean_ndvi,
    agriArea: item.total_agri_area,
    stressArea: item.stressed_agri_area,
    timestamp: item.timestamp.split(' ')[1] || item.timestamp,
    filename: item.filename
  }));

  // Circular gauge data for Harvest
  const harvestGaugeData = [
    { name: 'Maturity', value: 72 },
    { name: 'Remaining', value: 28 }
  ];

  return (
    <div className="min-h-screen p-8 bg-[#EEF4FA] flex items-center justify-center">
      
      {/* MAIN CONTAINER WITHOUT OUTER BORDER ROUNDING */}
      <div className="w-full max-w-[1600px] bg-[#EEF4FA] flex flex-col gap-[20px] relative">
        
        {/* FANCY FULL-SCREEN LOADING OVERLAY */}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-[#FFFFFF]/90 z-50 flex flex-col items-center justify-center p-10 animate-fadeIn">
            <div className="w-full max-w-lg bg-white rounded-[24px] p-10 text-center shadow-lg relative overflow-hidden">
              <div className="m3-scanline"></div>
              <Compass className="w-14 h-14 text-[#1D4ED8] mx-auto mb-6 animate-spin" style={{ animationDuration: '4s' }} />
              
              <h3 className="text-lg font-bold text-[#1E293B] mb-2">
                Đang phân tích hình ảnh vệ tinh
              </h3>
              <p className="text-xs text-[#64748B] mb-8">Hệ thống đang chạy model U-Net phân đoạn đất đai và đo đạc chỉ số NDVI...</p>
              
              {/* Linear progress bar */}
              <div className="w-full h-1.5 bg-[#EEF4FA] rounded-full overflow-hidden mb-6">
                <div 
                  className="h-full bg-[#1D4ED8] transition-all duration-500 rounded-full"
                  style={{ width: `${((loadingStep + 1) / loadingSteps.length) * 100}%` }}
                ></div>
              </div>

              <div className="h-10 flex items-center justify-center">
                <p className="text-xs font-bold text-[#1D4ED8] animate-pulse">
                  {loadingSteps[loadingStep]}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* HÀNG TRÊN CÙNG: TOP NAVIGATION & STATS */}
        <header className="w-full flex items-center justify-between gap-[20px] flex-wrap">
          
          {/* Top Tabs - Monochromatic active indicators */}
          <div className="flex items-center gap-3 bg-white p-2.5 rounded-full shadow-sm border border-[#E0E8E1]/20">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-[#1E40AF] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#1E293B] hover:bg-[#EEF4FA]'
              }`}
            >
              Bảng Điều Khiển
            </button>
            <button 
              onClick={() => {
                if (analysisResult) {
                  setActiveTab('analysis');
                } else {
                  alert("Vui lòng phân tích hình ảnh ở cột bên phải trước.");
                }
              }}
              className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all ${
                activeTab === 'analysis'
                  ? 'bg-[#1E40AF] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#1E293B] hover:bg-[#EEF4FA]'
              }`}
            >
              Phân Tích Chi Tiết
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all ${
                activeTab === 'history'
                  ? 'bg-[#1E40AF] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#1E293B] hover:bg-[#EEF4FA]'
              }`}
            >
              Nhật Ký Phân Tích
            </button>
          </div>

          {/* Stats quick view - Dàn ngang */}
          <div className="flex items-center gap-[20px]">
            <div className="bg-white px-5 py-3 rounded-full shadow-sm flex items-center gap-3 border border-[#E0E8E1]/20">
              <span className="w-2.5 h-2.5 bg-[#3B82F6] rounded-full animate-pulse"></span>
              <span className="text-xs font-bold text-[#1E293B]">{totalAnalyzed || 92} Ảnh đã xử lý</span>
            </div>
            <div className="bg-white px-5 py-3 rounded-full shadow-sm flex items-center gap-3 border border-[#E0E8E1]/20">
              <span className="w-2.5 h-2.5 bg-[#34A853] rounded-full"></span>
              <span className="text-xs font-bold text-[#1E293B]">{avgNDVI !== '0.000' ? avgNDVI : '0.518'} Chỉ số NDVI TB</span>
            </div>
            <div className="bg-white px-5 py-3 rounded-full shadow-sm flex items-center gap-3 border border-[#E0E8E1]/20">
              <span className="w-2.5 h-2.5 bg-[#FBBC05] rounded-full"></span>
              <span className="text-xs font-bold text-[#1E293B]">{totalAgriArea !== '0.00' ? totalAgriArea : '315.00'} ha Đất trồng</span>
            </div>
          </div>

        </header>

        {/* KHU VỰC NỘI DUNG CHÍNH: ASYMMETRIC 4-COLUMN GRID */}
        <div className="grid grid-cols-12 gap-[20px]">
          
          {/* CỘT 1 (Bên trái) - Chiếm 23% - 25% (col-span-3) */}
          <div className="col-span-3 flex flex-col gap-[20px]">
            
            {/* Operator Profile Card */}
            <div className="m3-card flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-[#EEF4FA] flex items-center justify-center text-xl font-bold text-[#1E40AF] border-2 border-white shadow-md mb-4 relative overflow-hidden">
                <User size={36} />
              </div>
              <h3 className="font-extrabold text-base text-[#1E293B]">Alex Chen</h3>
              <p className="text-xs text-[#64748B] font-semibold mt-0.5">Chuyên viên Vận hành GIS</p>
            </div>

            {/* Sensor / Navigation Menu list */}
            <div className="m3-card flex-1 flex flex-col justify-between">
              <div className="space-y-2.5">
                <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider mb-4 px-2">HỆ THỐNG THIẾT BỊ</p>
                
                <div className="m3-nav-item active">
                  <Satellite className="w-5 h-5" />
                  <span>Sentinel-2 Swaths</span>
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </div>
                
                <div className="m3-nav-item">
                  <Database className="w-5 h-5" />
                  <span>SQLite Registry</span>
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </div>

                <div className="m3-nav-item">
                  <Settings className="w-5 h-5" />
                  <span>Trạm Thu Mặt Đất</span>
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </div>

                <div className="m3-nav-item">
                  <HelpCircle className="w-5 h-5" />
                  <span>Tài Liệu Hướng Dẫn</span>
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </div>
              </div>
              
              <div className="mt-8 p-4 bg-[#EEF4FA] rounded-[20px] flex items-center gap-3">
                <Info className="w-5 h-5 text-[#1E40AF] flex-shrink-0" />
                <span className="text-[10px] text-[#64748B] leading-normal font-semibold">
                  Hệ thống kết nối trực tiếp Sentinel API & SQLite cục bộ.
                </span>
              </div>
            </div>

          </div>

          {/* CỘT 2 & 3 (Ở giữa) - Chiếm 50% (col-span-6) */}
          <div className="col-span-6 flex flex-col gap-[20px]">
            
            {/* Hàng trên: chia đôi cho cột 2 và cột 3 */}
            <div className="grid grid-cols-2 gap-[20px]">
              
              {/* CỘT 2 (Thời gian chín lúa - Circle Progress) */}
              <div className="m3-card flex flex-col items-center justify-between text-center min-h-[220px]">
                <div className="w-full flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-[#1E293B]">Độ chín lúa nước</span>
                  <span className="text-[10px] bg-[#EEF4FA] text-[#1E40AF] px-2 py-0.5 rounded-full font-bold">Vùng Đồng Bằng</span>
                </div>
                
                {/* Radial Recharts Simulating circular tracker */}
                <div className="w-32 h-32 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={harvestGaugeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={36}
                        outerRadius={46}
                        startAngle={90}
                        endAngle={-270}
                        dataKey="value"
                      >
                        <Cell fill="#1D4ED8" />
                        <Cell fill="#EEF4FA" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute text-center">
                    <p className="text-xl font-black text-[#1E293B]">72%</p>
                    <p className="text-[8px] text-[#64748B] font-bold uppercase">Maturity</p>
                  </div>
                </div>

                <p className="text-[10px] text-[#64748B] font-semibold mt-2">Dự kiến bắt đầu thu hoạch trong 12 ngày tới</p>
              </div>

              {/* CỘT 3 (Cấu trúc thổ nhưỡng - Progress Bar Chart) */}
              <div className="m3-card flex flex-col justify-between min-h-[220px]">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold text-[#1E293B]">Phân bố cây trồng</span>
                  <span className="text-[10px] text-[#64748B] font-bold">ha</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span>Đất lúa (Hectares)</span>
                      <span className="text-[#1D4ED8]">245 ha</span>
                    </div>
                    {/* Pill progress bar */}
                    <div className="w-full h-2.5 bg-[#EEF4FA] rounded-full overflow-hidden">
                      <div className="h-full bg-[#1D4ED8] rounded-full" style={{ width: '70%' }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span>Hoa màu (Hectares)</span>
                      <span className="text-[#34A853]">70 ha</span>
                    </div>
                    {/* Pill progress bar */}
                    <div className="w-full h-2.5 bg-[#EEF4FA] rounded-full overflow-hidden">
                      <div className="h-full bg-[#34A853] rounded-full" style={{ width: '30%' }}></div>
                    </div>
                  </div>
                </div>

                <div className="text-[9px] text-[#64748B] leading-relaxed border-t border-[#F1F3F4] pt-2.5 flex items-center gap-1">
                  <Info className="w-3 h-3 text-[#1D4ED8]" />
                  <span>Tổng diện tích lúa & màu chiếm 315 ha</span>
                </div>
              </div>

            </div>

            {/* HÀNG DƯỚI (col-span-2) - Chiếm trọn Cột 2+3 */}
            {activeTab === 'dashboard' && (
              <div className="m3-card flex-1 flex flex-col justify-between min-h-[460px]">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h4 className="font-extrabold text-sm text-[#1E293B]">Xu hướng sức khỏe cây trồng (NDVI)</h4>
                    <p className="text-xs text-[#64748B]">Chỉ số thực vật trung bình qua các lần phân tích</p>
                  </div>
                  <div className="p-2.5 bg-[#EEF4FA] rounded-full text-[#1E40AF] shadow-sm">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>

                {historyData.length > 0 ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={ndviTrendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F3F4" />
                        <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                        <YAxis stroke="#64748B" fontSize={11} domain={[-0.2, 1.0]} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#DADCE0', borderRadius: '16px', boxParagraph: '0 8px 24px rgba(0,0,0,0.06)' }}
                          labelStyle={{ color: '#1E293B', fontWeight: 'bold' }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="ndvi" 
                          name="NDVI trung bình" 
                          stroke="#1D4ED8" 
                          strokeWidth={3.5} 
                          activeDot={{ r: 6 }}
                          dot={{ stroke: '#1D4ED8', strokeWidth: 2, r: 4, fill: '#FFFFFF' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#EEF4FA]/50 rounded-[20px] border border-dashed border-[#E3E8F0]">
                    <History className="w-10 h-10 text-[#64748B] mb-2 animate-bounce" />
                    <p className="text-xs font-bold text-[#1E293B] mb-1">Chưa có bản ghi nào</p>
                    <p className="text-[10px] text-[#64748B] max-w-xs mx-auto">Vui lòng tải ảnh lên ở cột bên phải để bắt đầu phân tích dữ liệu.</p>
                  </div>
                )}
                
                <div className="mt-4 pt-4 border-t border-[#F1F3F4] text-[10px] text-[#64748B] flex justify-between items-center font-semibold">
                  <span>* Ghi nhận và phân tích dữ liệu tự động lưu vào SQLite.</span>
                  <span className="text-[#1D4ED8] font-bold">Node: Vệ tinh Sentinel-2</span>
                </div>
              </div>
            )}

            {/* REAL-TIME ANALYSIS RENDERED INSIDE COLUMN 2+3 */}
            {activeTab === 'analysis' && analysisResult && (
              <div className="m3-card flex-1 flex flex-col gap-6 min-h-[460px]">
                
                {/* Visual panels */}
                <div className="grid grid-cols-3 gap-5">
                  <div className="flex flex-col gap-2">
                    <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Ảnh gốc (RGB)</p>
                    <div className="h-44 rounded-[20px] bg-[#EEF4FA] overflow-hidden flex items-center justify-center relative shadow-inner">
                      <img src={analysisResult.images.original} alt="Gốc" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Bản đồ thổ nhưỡng AI</p>
                    <div className="h-44 rounded-[20px] bg-[#EEF4FA] overflow-hidden flex items-center justify-center relative shadow-inner">
                      <img src={analysisResult.images.segmentation} alt="AI" className="max-h-full max-w-full object-contain" />
                      {hoveredClassIndex !== null && (
                        <div className="absolute inset-0 bg-white/40 pointer-events-none transition-all flex items-center justify-center">
                          <span className="px-2.5 py-1 bg-white border border-[#1D4ED8] rounded-full text-[9px] font-bold text-[#1E293B]">
                            {LABELS[hoveredClassIndex].name}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Sức khỏe cây trồng (NDVI)</p>
                    <div className="h-44 rounded-[20px] bg-[#EEF4FA] overflow-hidden flex items-center justify-center relative shadow-inner">
                      <img src={analysisResult.images.crop_health} alt="NDVI" className="max-h-full max-w-full object-contain" />
                    </div>
                  </div>
                </div>

                {/* Data breakdown */}
                <div className="bg-[#EEF4FA]/50 p-4 rounded-[20px] border border-[#E3E8F0]">
                  <h5 className="text-xs font-bold text-[#1E293B] mb-2 uppercase">Chỉ số đo đạc</h5>
                  <div className="grid grid-cols-4 gap-4 text-center">
                    <div className="bg-white p-2 rounded-xl border border-[#E3E8F0]">
                      <p className="text-[9px] text-[#64748B] font-bold uppercase">NDVI Trung Bình</p>
                      <p className="text-sm font-black text-[#34A853]">{analysisResult.metrics.mean_ndvi}</p>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-[#E3E8F0]">
                      <p className="text-[9px] text-[#64748B] font-bold uppercase">Tổng trồng trọt</p>
                      <p className="text-sm font-black text-[#1E293B]">{analysisResult.metrics.total_agri_area_ha} ha</p>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-[#E3E8F0]">
                      <p className="text-[9px] text-[#64748B] font-bold uppercase">Cây khỏe mạnh</p>
                      <p className="text-sm font-black text-[#1D4ED8]">{analysisResult.metrics.healthy_agri_area_ha} ha</p>
                    </div>
                    <div className="bg-white p-2 rounded-xl border border-[#E3E8F0]">
                      <p className="text-[9px] text-[#64748B] font-bold uppercase">Suy thoái / Bệnh</p>
                      <p className="text-sm font-black text-[#D93025]">{analysisResult.metrics.stressed_agri_area_ha} ha</p>
                    </div>
                  </div>
                </div>

                {/* Table details */}
                <div className="overflow-y-auto max-h-[160px] pr-2">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-[#EEF4FA] text-[#64748B] font-bold uppercase">
                        <th className="pb-1.5">Tên phân lớp</th>
                        <th className="pb-1.5 text-right">Hectares (ha)</th>
                        <th className="pb-1.5 text-right">Tỷ lệ (%)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysisResult.class_distribution.map((item, idx) => (
                        <tr 
                          key={idx} 
                          onMouseEnter={() => setHoveredClassIndex(idx)}
                          onMouseLeave={() => setHoveredClassIndex(null)}
                          className="border-b border-[#F1F3F4] text-[#3C4043] hover:bg-[#EEF4FA]/50"
                        >
                          <td className="py-1.5 flex items-center gap-2 capitalize font-semibold">
                            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: LABELS[idx].color }}></span>
                            <span>{LABELS[idx].name}</span>
                          </td>
                          <td className="py-1.5 text-right font-mono font-bold text-[#1E293B]">{item.area_ha.toFixed(2)}</td>
                          <td className="py-1.5 text-right font-mono text-[#64748B]">{item.percentage}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* SYSTEM LOGS TABLE */}
            {activeTab === 'history' && (
              <div className="m3-card flex-1 flex flex-col justify-between min-h-[460px]">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-bold text-sm text-[#1E293B]">Nhật ký phân tích</h3>
                    <p className="text-[10px] text-[#64748B]">Bản ghi chụp quét lưu trữ trong SQLite</p>
                  </div>
                  {historyData.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="px-4 py-2 bg-[#FCE8E6] text-[#C5221F] font-bold text-[10px] rounded-full hover:bg-[#FAD2CF] transition-all"
                    >
                      Xóa lịch sử
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto max-h-[320px]">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-[#EEF4FA] text-[#64748B] font-bold uppercase">
                        <th className="p-3 rounded-l-xl">Thời gian</th>
                        <th className="p-3">Tên Tệp</th>
                        <th className="p-3 text-center">NDVI TB</th>
                        <th className="p-3 text-right">Trồng trọt</th>
                        <th className="p-3 text-right rounded-r-xl">Tỷ lệ bệnh</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF4FA]">
                      {historyData.map((item, idx) => {
                        const stressPct = item.total_agri_area > 0 
                          ? ((item.stressed_agri_area / item.total_agri_area) * 100).toFixed(1)
                          : '0.0';
                        return (
                          <tr key={item.id} className="text-[#3C4043] hover:bg-[#EEF4FA]/30">
                            <td className="p-3 font-mono">{item.timestamp}</td>
                            <td className="p-3 font-bold truncate max-w-[150px]">{item.filename}</td>
                            <td className="p-3 text-center font-mono font-bold text-[#34A853]">{item.mean_ndvi.toFixed(3)}</td>
                            <td className="p-3 text-right font-mono font-bold text-[#1E293B]">{item.total_agri_area.toFixed(1)} ha</td>
                            <td className="p-3 text-right">
                              <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] font-bold ${
                                parseFloat(stressPct) > 30 ? 'bg-[#FCE8E6] text-[#C5221F]' : 'bg-[#E6F4EA] text-[#137333]'
                              }`}>
                                {stressPct}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>

          {/* CỘT 4 (Bên phải) - Chiếm 25% - 28% (col-span-3) */}
          <div className="col-span-3 flex flex-col gap-[20px]">
            
            {/* Drag & Drop Upload card */}
            <div className="m3-card space-y-4">
              <span className="text-xs font-bold text-[#1E293B] uppercase tracking-wider block">Nguồn dữ liệu vệ tinh</span>
              
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-[20px] p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[140px] bg-white ${
                  dragOver 
                    ? 'border-[#1D4ED8] bg-[#EEF4FA]/50' 
                    : 'border-[#DADCE0] hover:border-[#1D4ED8]/50'
                }`}
              >
                <input 
                  type="file" 
                  id="satellite-upload-c4" 
                  onChange={handleFileChange}
                  accept=".png,.jpg,.jpeg,.tif,.tiff"
                  className="hidden" 
                  disabled={isAnalyzing}
                />
                <label htmlFor="satellite-upload-c4" className="cursor-pointer flex flex-col items-center justify-center w-full">
                  <UploadCloud className="w-9 h-9 mb-2 text-[#1D4ED8]" />
                  {selectedFile ? (
                    <div className="w-full">
                      <p className="text-[11px] font-bold text-[#1E293B] truncate max-w-[180px] mx-auto">{selectedFile.name}</p>
                      <p className="text-[9px] text-[#64748B]">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-bold text-[#1E293B]">Tải lên ảnh vệ tinh</p>
                      <p className="text-[9px] text-[#64748B] mt-1">Kéo thả PNG, JPG hoặc TIF</p>
                    </div>
                  )}
                </label>
              </div>

              {/* Resolution Slider inside Card */}
              <div className="bg-[#EEF4FA]/50 p-4 rounded-[20px] border border-[#E3E8F0] space-y-2">
                <div className="flex justify-between text-[11px] font-bold">
                  <span>Độ phân giải</span>
                  <span className="text-[#1D4ED8]">{resolution} m/px</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="50" 
                  value={resolution}
                  onChange={(e) => setResolution(parseInt(e.target.value))}
                  disabled={isAnalyzing}
                  className="w-full h-1 bg-[#DADCE0] rounded-lg appearance-none cursor-pointer accent-[#1D4ED8]"
                />
              </div>

              <button
                onClick={handleAnalyze}
                disabled={!selectedFile || isAnalyzing}
                className="w-full m3-btn-primary py-3 flex items-center justify-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>ĐANG XỬ LÝ...</span>
                  </>
                ) : (
                  <>
                    <Activity className="w-4 h-4" />
                    <span>BẮT ĐẦU PHÂN TÍCH</span>
                  </>
                )}
              </button>
            </div>

            {/* Column 4 Bottom: Onboarding Tasks (Classic Blue #1E40AF) */}
            <div className="m3-onboarding-task flex-1 flex flex-col justify-between min-h-[300px]">
              <div>
                <span className="text-xs font-bold text-white uppercase tracking-wider block mb-4">NHIỆM VỤ VẬN HÀNH</span>
                
                <div className="space-y-3.5">
                  {tasks.map(t => (
                    <div 
                      key={t.id} 
                      onClick={() => toggleTask(t.id)}
                      className="flex items-center gap-3 cursor-pointer select-none group"
                    >
                      <div className={`w-4 h-4 rounded flex items-center justify-center transition-all ${
                        t.checked 
                          ? 'bg-[#3B82F6] text-white' 
                          : 'border border-white/40 group-hover:border-white/80'
                      }`}>
                        {t.checked && <span className="text-[10px]">✔</span>}
                      </div>
                      <span className={`text-[11px] font-medium leading-relaxed ${
                        t.checked ? 'line-through text-white/50' : 'text-white'
                      }`}>
                        {t.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between text-[10px] text-white/60 font-bold">
                <span>Trạng thái trạm</span>
                <span className="px-2 py-0.5 rounded-full bg-[#3B82F6]/20 border border-[#3B82F6]/40 text-[#3B82F6]">
                  Chờ Đồng Bộ
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
