import React from 'react';
import { FiClock } from "react-icons/fi";

export default function Weather() {
  return (
    <div className="flex-1 flex items-center justify-center bg-slate-50 h-full">
      <div className="text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200">
          <FiClock className="text-slate-300" size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-700 mb-2">Thời tiết & Thủy lợi</h2>
        <p className="text-sm text-slate-500">Tính năng này sẽ sớm ra mắt trong bản cập nhật tiếp theo.</p>
      </div>
    </div>
  );
}
