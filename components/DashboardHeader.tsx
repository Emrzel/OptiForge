
import React, { useState, useMemo } from 'react';
import { Bell, Search, User, AlertTriangle, CreditCard, X, Briefcase, Database, Cpu } from 'lucide-react';
import { MATERIALS } from '../constants';

interface HeaderProps {
  hasAlert?: boolean;
  onBuyClick?: () => void;
  onNavigate: (tabId: string) => void;
}

const DashboardHeader: React.FC<HeaderProps> = ({ hasAlert = false, onBuyClick, onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Simulated search results based on app data
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    
    // Filter materials
    const matchedMaterials = MATERIALS.filter(m => 
      m.name.toLowerCase().includes(query) || m.oem.toLowerCase().includes(query)
    ).map(m => ({ 
      id: m.id, 
      targetTab: 'materials',
      title: m.name, 
      category: 'Malzeme', 
      meta: m.oem,
      icon: <Database size={12} className="text-blue-400" />
    }));

    // Filter simulated projects
    const projects = [
      { id: 'p1', targetTab: 'analytics', title: 'EV-Chassis-Opt', category: 'Proje', meta: 'Mert Demir', icon: <Briefcase size={12} className="text-amber-400" /> },
      { id: 'p2', targetTab: 'analytics', title: 'Battery-Housing-V2', category: 'Proje', meta: 'Mert Demir', icon: <Briefcase size={12} className="text-amber-400" /> },
      { id: 'p3', targetTab: 'analytics', title: 'Suspension-Link', category: 'Proje', meta: 'Selin Aksu', icon: <Briefcase size={12} className="text-amber-400" /> },
      { id: 's1', targetTab: 'gpu', title: 'Topology Optimization #4', category: 'Simülasyon', meta: 'GPU Cluster H100', icon: <Cpu size={12} className="text-purple-400" /> }
    ];

    const matchedProjects = projects.filter(p => 
      p.title.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)
    );

    return [...matchedMaterials, ...matchedProjects].slice(0, 6);
  }, [searchQuery]);

  const handleResultClick = (tabId: string) => {
    onNavigate(tabId);
    setSearchQuery('');
    setIsFocused(false);
  };

  return (
    <header className="h-16 border-b border-zinc-800 bg-[#0a0a0b]/80 backdrop-blur flex items-center justify-between px-8 shrink-0 z-30">
      <div className="flex items-center gap-4 flex-1 max-w-xl relative">
        <div className="relative w-full">
          <Search 
            className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-200 ${isFocused ? 'text-blue-500' : 'text-zinc-500'}`} 
            size={16} 
          />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder="Proje, parça veya simülasyon ara..." 
            className={`w-full bg-zinc-900 border border-zinc-800 rounded-lg py-1.5 pl-10 pr-10 text-sm text-zinc-300 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all ${isFocused ? 'bg-zinc-900/50 shadow-lg shadow-blue-500/5' : ''}`}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded transition-all"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {isFocused && searchQuery && (
          <div className="absolute top-full left-0 w-full mt-2 bg-zinc-900 border border-zinc-800 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 z-50">
            {searchResults.length > 0 ? (
              <div className="p-1">
                <p className="text-[10px] font-bold text-zinc-600 px-3 py-2 uppercase tracking-widest border-b border-zinc-800/50 mb-1">Bulunan Sonuçlar</p>
                {searchResults.map((result) => (
                  <button 
                    key={result.id}
                    onMouseDown={(e) => {
                      e.preventDefault(); // Prevent onBlur from closing before click
                      handleResultClick(result.targetTab);
                    }}
                    className="w-full text-left px-3 py-2.5 hover:bg-zinc-800/80 rounded-lg transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 bg-zinc-950 rounded-md border border-zinc-800 group-hover:border-blue-500/30 transition-colors">
                        {result.icon}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-zinc-200 group-hover:text-white transition-colors">{result.title}</p>
                        <p className="text-[10px] text-zinc-500">{result.meta}</p>
                      </div>
                    </div>
                    <span className="text-[9px] bg-zinc-950 border border-zinc-800 text-zinc-500 px-2 py-0.5 rounded uppercase font-bold group-hover:border-blue-500/30 group-hover:text-blue-400 transition-all">
                      {result.category}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-zinc-900/50">
                <Search size={24} className="mx-auto text-zinc-800 mb-3" />
                <p className="text-xs text-zinc-500">
                  <span className="text-zinc-400 font-bold">"{searchQuery}"</span> için eşleşme bulunamadı.
                </p>
              </div>
            )}
            <div className="bg-zinc-950/50 p-2 text-center border-t border-zinc-800">
              <button 
                onMouseDown={(e) => {
                   e.preventDefault();
                   handleResultClick('analytics');
                }}
                className="text-[10px] font-bold text-blue-500 hover:text-blue-400 uppercase tracking-widest transition-colors"
              >
                Tüm Sonuçları Gör
              </button>
            </div>
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-6">
        <button 
          onClick={onBuyClick}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] font-bold text-zinc-400 hover:text-white hover:border-blue-500 transition-all active:scale-95"
        >
          <CreditCard size={14} className="text-blue-500" />
          KOTA SATIN AL
        </button>

        {hasAlert && (
          <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/30 rounded-full animate-pulse">
            <AlertTriangle size={14} className="text-red-500" />
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-tighter">Düşük Kota Uyarısı</span>
          </div>
        )}
        
        <button className={`transition-colors relative ${hasAlert ? 'text-red-500' : 'text-zinc-400 hover:text-white'}`}>
          <Bell size={20} />
          {hasAlert && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-zinc-950"></span>}
        </button>
        
        <div className="flex items-center gap-3 pl-6 border-l border-zinc-800">
          <div className="text-right">
            <p className="text-sm font-medium text-white leading-none">Eng. Mert Demir</p>
            <p className="text-[10px] text-zinc-500 mt-1">Baş Şasi Mühendisi</p>
          </div>
          <div className="w-9 h-9 bg-zinc-800 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-400 overflow-hidden">
             <div className="w-full h-full bg-gradient-to-br from-zinc-700 to-zinc-900 flex items-center justify-center">
                <User size={18} />
             </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
