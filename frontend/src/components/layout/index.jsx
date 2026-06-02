import React from 'react';
import { Outlet } from 'react-router-dom';
import { useMenu, useNavigation } from "@refinedev/core";
import { motion } from 'framer-motion';
import { FaGlobeAsia } from "react-icons/fa";
import { FiFileText, FiActivity, FiLayers } from "react-icons/fi";

export default function Layout() {
  const { menuItems, selectedKey } = useMenu();
  const { push } = useNavigation();

  return (
    <div className="flex flex-col h-screen bg-[#f4f7fc] text-slate-800 font-sans selection:bg-blue-200 selection:text-blue-900 overflow-hidden">
      
      {/* Top Header */}
      <header className="h-[72px] bg-white border-b border-slate-100 flex items-center justify-between px-6 lg:px-10 flex-shrink-0 z-20 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
        
        {/* Left: Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#1e3a8a] rounded-lg flex items-center justify-center shadow-md">
            <FaGlobeAsia className="text-white text-xl" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 leading-tight">GIS Analytics</h1>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">PLATFORM</div>
          </div>
        </div>
        
        {/* Middle: Navigation Pills */}
        <div className="hidden md:flex items-center bg-slate-50 p-1 rounded-full border border-slate-200 shadow-inner">
          {menuItems.map((item) => {
            const isActive = selectedKey === item.key;
            return (
              <button
                key={item.key}
                onClick={() => push(item.route)}
                className={`relative px-5 py-2 text-sm font-bold rounded-full transition-all duration-300 ${isActive ? 'text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="header-active-tab" 
                    className="absolute inset-0 bg-white rounded-full border border-slate-200 shadow-sm"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            )
          })}
        </div>
        
        {/* Right: Stats & Avatar */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-3 text-sm font-bold text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
            <div className="flex items-center gap-1.5"><FiFileText className="text-blue-500" /> 6</div>
            <div className="flex items-center gap-1.5"><FiActivity className="text-emerald-500" /> 0.411</div>
            <div className="flex items-center gap-1.5"><FiLayers className="text-amber-500" /> 3467.25 ha</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 p-0.5 cursor-pointer hover:scale-105 transition-transform shadow-md">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-blue-800 text-sm">
              AD
            </div>
          </div>
        </div>

      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        <Outlet />
      </main>
      
    </div>
  );
}
