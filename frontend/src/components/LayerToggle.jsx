import React from 'react';

const LayerToggle = ({ label, checked, onChange }) => (
  <div className="flex items-center justify-between group cursor-pointer py-2" onClick={onChange}>
    <span className={`text-[15px] transition-colors ${checked ? 'font-bold text-slate-900' : 'font-medium text-slate-500 group-hover:text-slate-700'}`}>
      {label}
    </span>
    <div className={`w-12 h-[26px] rounded-full relative transition-all duration-300 ease-in-out ${checked ? 'bg-emerald-500' : 'bg-slate-200 group-hover:bg-slate-300'}`}>
      <div className={`w-[22px] h-[22px] bg-white rounded-full absolute top-[2px] shadow-sm transition-all duration-300 ease-in-out ${checked ? 'left-[24px]' : 'left-[2px]'}`}></div>
    </div>
  </div>
);

export default LayerToggle;
