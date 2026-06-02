import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiCheckCircle } from 'react-icons/fi';

const CustomDropdown = ({ options, value, onChange, placeholder, icon: Icon, width = "w-full", align = "left" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative ${width}`} ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between border border-slate-200 bg-white hover:bg-slate-50 rounded-xl py-2.5 px-3.5 text-[13px] font-semibold text-slate-700 shadow-sm transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          {Icon && <Icon className="text-slate-400 shrink-0" size={16} />}
          <span className="truncate">{value ? value.label : placeholder}</span>
        </div>
        <FiChevronDown className={`text-slate-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#0f5c3d]' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className={`absolute z-[100] top-[calc(100%+8px)] ${align === 'right' ? 'right-0' : 'left-0'} min-w-full w-max bg-white border border-slate-100 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] overflow-hidden`}
          >
            <div className="max-h-60 overflow-y-auto py-1.5 custom-scrollbar">
              {options.map((opt, idx) => (
                <div 
                  key={idx}
                  onClick={() => { onChange(opt); setIsOpen(false); }}
                  className={`px-4 py-2.5 text-[13px] cursor-pointer transition-colors flex items-center justify-between group ${value?.value === opt.value ? 'bg-emerald-50/80 text-[#0f5c3d] font-bold' : 'text-slate-600 hover:bg-slate-50 font-medium'}`}
                >
                  <span>{opt.label}</span>
                  {value?.value === opt.value && <FiCheckCircle className="text-[#0f5c3d] opacity-80" size={14} />}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default CustomDropdown;
