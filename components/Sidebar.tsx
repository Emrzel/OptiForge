
import React, { useState } from 'react';
import { NAV_ITEMS } from '../constants';
import { LogOut, ChevronRight, RefreshCcw } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (id: string) => void;
  currentQuota: number;
  totalQuota: number;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, currentQuota, totalQuota }) => {
  const usagePercentage = (currentQuota / totalQuota) * 100;
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleSignOut = () => {
    setIsLoggingOut(true);
    // Simulate a logout process
    setTimeout(() => {
      setIsLoggingOut(false);
      setActiveTab('dashboard');
      window.location.reload(); // Refresh the app state
    }, 1500);
  };
  
  return (
    <aside className="w-64 h-screen border-r border-zinc-800 bg-zinc-950 flex flex-col shrink-0 z-20 relative">
      {isLoggingOut && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
          <RefreshCcw size={40} className="text-blue-500 animate-spin mb-4" />
          <p className="text-sm font-bold text-white uppercase tracking-widest">Oturum Kapatılıyor...</p>
        </div>
      )}

      <div className="p-6 flex items-center gap-3">
        <div 
          className="w-10 h-10 flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95" 
          onClick={() => setActiveTab('dashboard')}
        >
          <img src="logo.png" alt="OptiForge Logo" className="w-full h-full object-contain" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white leading-none">OptiForge</h1>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-4 px-2">Workspace</p>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
              item.id === activeTab 
                ? 'bg-zinc-800 text-white border border-zinc-700 shadow-lg' 
                : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className={`${item.id === activeTab ? 'text-blue-500' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                {item.icon}
              </span>
              {item.label}
            </div>
            {item.id === activeTab && <ChevronRight size={14} className="text-zinc-600" />}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-zinc-900 bg-zinc-950">
        <div className="bg-zinc-900/40 rounded-xl p-4 border border-zinc-800/50">
          <div className="flex justify-between items-center mb-3">
            <p className="text-[10px] font-bold text-zinc-500 tracking-wider uppercase">Kotayı Hesapla</p>
            <span className={`text-[10px] font-mono font-bold ${usagePercentage > 90 ? 'text-red-500' : 'text-blue-400'}`}>
              {usagePercentage.toFixed(1)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden mb-3">
            <div 
              className={`h-full transition-all duration-1000 shadow-[0_0_8px_rgba(37,99,235,0.4)] ${usagePercentage > 90 ? 'bg-red-500' : 'bg-gradient-to-r from-blue-600 to-blue-400'}`}
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            ></div>
          </div>
          <p className="text-[11px] text-zinc-400 font-medium font-mono">H100-SXM: <span className="text-zinc-200">{currentQuota.toFixed(1)} / {totalQuota}</span></p>
        </div>
        
        <button 
          onClick={handleSignOut}
          className="w-full mt-4 flex items-center gap-3 px-3 py-2 text-sm text-zinc-500 hover:text-red-400 transition-colors active:scale-95"
        >
          <LogOut size={18} />
          Çıkış Yap
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
