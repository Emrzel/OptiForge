
import React, { useState, useMemo, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import DashboardHeader from './components/DashboardHeader';
import ThreeViewer from './components/ThreeViewer';
import { MATERIALS, STANDARDS, NAV_ITEMS } from './constants';
import { OptimizationParams, OptimizationResult, ConsumptionEntry } from './types';
import { getDesignOptimizationSuggestions } from './services/geminiService';
import { AreaChart, Area, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie } from 'recharts';
import { 
  Play, RotateCcw, Download, ShieldCheck, Weight, Zap, 
  Layers, Info, CheckCircle2, SplitSquareVertical, 
  Timer, Cpu, History, AlertTriangle, CheckCircle, XCircle,
  ArrowRight, Scale, Activity, Database, TrendingUp, Battery,
  Leaf, PackageCheck, Clock, Coins, CreditCard, ChevronUp, ArrowUpRight,
  Check, Users, Shield, Settings, FileOutput, Key, Bell, Mail, Smartphone,
  Plus, MoreVertical, Trash2, Edit3, Globe, Lock, Save, RefreshCcw, X,
  ExternalLink, BarChart3, CreditCard as CardIcon
} from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const traditionalWeight = 12.4;
  const packagesRef = useRef<HTMLDivElement>(null);

  // QUOTA & SPENDING STATE
  const [usedQuota, setUsedQuota] = useState(742.5);
  const [totalQuota, setTotalQuota] = useState(1000);
  // Track total amount spent on quota packages
  const [totalSpent, setTotalSpent] = useState(349.00); 
  const [purchaseAnimation, setPurchaseAnimation] = useState(false);
  const [saveAnimation, setSaveAnimation] = useState(false);
  
  const [consumptionHistory, setConsumptionHistory] = useState<ConsumptionEntry[]>([
    { id: 'TR-9281', engineer: 'Eng. Mert Demir', project: 'EV-Chassis-Opt', material: 'Ford 7075 Al', duration: 12, quotaUsed: 1.5, timestamp: '2024-05-20 14:30', status: 'Success' },
    { id: 'TR-9275', engineer: 'Eng. Mert Demir', project: 'Battery-Housing-V2', material: 'Carbon Fiber', duration: 24, quotaUsed: 3.2, timestamp: '2024-05-20 11:15', status: 'Success' },
    { id: 'TR-9260', engineer: 'Eng. Selin Aksu', project: 'Suspension-Link', material: 'Ti-6Al-4V', duration: 8, quotaUsed: 0.8, timestamp: '2024-05-19 16:45', status: 'Success' },
  ]);

  // CONFIGURATION STATES
  const [users, setUsers] = useState([
    { id: 1, name: 'Mert Demir', role: 'Admin', status: 'Active', email: 'm.demir@oem.com' },
    { id: 2, name: 'Selin Aksu', role: 'Engineer', status: 'Active', email: 's.aksu@oem.com' },
    { id: 3, name: 'Caner Yılmaz', role: 'Viewer', status: 'Offline', email: 'c.yilmaz@oem.com' },
  ]);

  // Modals States
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [pendingPackage, setPendingPackage] = useState<{ units: number, price: number } | null>(null);

  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Engineer' });
  const [cardData, setCardData] = useState({ holder: '', number: '', expiry: '', cvv: '' });

  // Material Info Modal State
  const [infoMaterialId, setInfoMaterialId] = useState<string | null>(null);
  const selectedInfoMaterial = useMemo(() => 
    MATERIALS.find(m => m.id === infoMaterialId) || null
  , [infoMaterialId]);

  const defaultSettings = {
    defaultOEM: 'ford-spec',
    autoApproval: false,
    exportFormats: { STEP: true, STL: true, IGES: false },
    notifications: { email: true, sms: false, inApp: true },
    criticalQuotaAlert: 15,
    apiToken: 'OP-492-BX-9022-X90'
  };

  const [settings, setSettings] = useState(defaultSettings);

  const [params, setParams] = useState<OptimizationParams>({
    material: 'ford-7075',
    targetWeight: 8.2,     
    loadPoints: 4,
    safetyFactor: 2.8,
    automotiveStandard: 'ford-spec'
  });

  const [result, setResult] = useState<OptimizationResult>({
    confidenceScore: 0,
    weightReduction: 0,
    rangeImpact: 0,
    estimatedCost: 0,
    gpuUsage: 0,
    geometryId: '',
    status: 'idle'
  });

  const [isValidating, setIsValidating] = useState(false);
  const [compareMode, setCompareMode] = useState(false);

  // --- CALCULATIONS ---
  const currentMaterial = useMemo(() => 
    MATERIALS.find(m => m.id === params.material) || MATERIALS[0]
  , [params.material]);

  useEffect(() => {
    if (params.targetWeight < currentMaterial.minWeight) {
      setParams(prev => ({ ...prev, targetWeight: currentMaterial.minWeight }));
    } else if (params.targetWeight > currentMaterial.maxWeight) {
      setParams(prev => ({ ...prev, targetWeight: currentMaterial.maxWeight }));
    }
  }, [currentMaterial]);

  const activeReduction = useMemo(() => 
    ((traditionalWeight - params.targetWeight) / traditionalWeight) * 100
  , [params.targetWeight]);

  const weightSavingsKg = useMemo(() => 
    (traditionalWeight - params.targetWeight)
  , [params.targetWeight]);

  const rangeGain = useMemo(() => 
    (weightSavingsKg / 10) * 0.5
  , [weightSavingsKg]);

  const carbonSavingsTons = useMemo(() => 
    (weightSavingsKg * 28.5 / 1000)
  , [weightSavingsKg]);

  const daysSaved = useMemo(() => {
    return Math.floor(15 + (activeReduction * 0.65));
  }, [activeReduction]);

  const totalStockSavings = useMemo(() => {
    const baseDailyCost = 450;
    const savings = daysSaved * (baseDailyCost * currentMaterial.costImpact);
    return savings.toLocaleString(undefined, { maximumFractionDigits: 0 });
  }, [daysSaved, currentMaterial]);

  const weightData = [
    { name: 'Geleneksel', weight: traditionalWeight, color: '#27272a' },
    { name: 'OptiForge', weight: params.targetWeight, color: '#3b82f6' }
  ];

  const quotaAlert = usedQuota / totalQuota > 0.9;
  const remainingQuota = totalQuota - usedQuota;

  // --- ACTIONS ---
  const handleOptimize = async () => {
    if (remainingQuota <= 0) {
      setActiveTab('gpu');
      return;
    }

    setResult(prev => ({ ...prev, status: 'processing' }));
    setIsValidating(false);
    
    const response = await getDesignOptimizationSuggestions(params);
    
    if (response) {
      const gpuUsed = response.gpuUsageUnits || 1.2;
      
      setResult({
        status: 'completed',
        confidenceScore: response.confidenceScore,
        weightReduction: response.weightReductionPercentage,
        rangeImpact: response.rangeImpactKm,
        estimatedCost: gpuUsed * 0.45,
        gpuUsage: gpuUsed,
        geometryId: `OPT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
      });

      setUsedQuota(prev => prev + gpuUsed);

      setConsumptionHistory(prev => [{
        id: `TR-${Math.floor(Math.random() * 10000)}`,
        engineer: 'Eng. Mert Demir',
        project: 'Generative Synthesis',
        material: currentMaterial.name,
        duration: response.computeDurationSeconds || 15,
        quotaUsed: gpuUsed,
        timestamp: new Date().toLocaleString().split(',')[0] + ' ' + new Date().toLocaleTimeString().slice(0, 5),
        status: 'Success'
      }, ...prev]);

      setActiveTab('analytics');
    } else {
      setResult(prev => ({ ...prev, status: 'error' }));
    }
  };

  const startPurchaseQuota = (pkg: { units: number, price: number }) => {
    setPendingPackage(pkg);
    setIsPaymentModalOpen(true);
  };

  const confirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPackage) return;
    
    setIsProcessingPayment(true);
    
    // Simulate transaction delay
    setTimeout(() => {
      setTotalQuota(prev => prev + pendingPackage.units);
      // Update dynamic total spending
      setTotalSpent(prev => prev + pendingPackage.price);
      setPurchaseAnimation(true);
      setIsProcessingPayment(false);
      setIsPaymentModalOpen(false);
      setPendingPackage(null);
      setCardData({ holder: '', number: '', expiry: '', cvv: '' });
      
      setTimeout(() => setPurchaseAnimation(false), 3000);
    }, 2000);
  };

  const handleBuyButtonClick = () => {
    setActiveTab('gpu');
    setTimeout(() => {
      packagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const selectMaterial = (id: string) => {
    setParams({ ...params, material: id });
    setActiveTab('dashboard');
  };

  // --- CONFIGURATION ACTIONS ---
  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email) return;

    const userEntry = {
      id: Date.now(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      status: 'Active' as const
    };

    setUsers([...users, userEntry]);
    setNewUser({ name: '', email: '', role: 'Engineer' });
    setIsUserModalOpen(false);
  };

  const deleteUser = (id: number) => {
    setUsers(users.filter(u => u.id !== id));
  };

  const toggleUserStatus = (id: number) => {
    setUsers(users.map(u => u.id === id ? { ...u, status: u.status === 'Active' ? 'Offline' : 'Active' } : u));
  };

  const generateNewToken = () => {
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let token = "OP-";
    for (let i = 0; i < 16; i++) {
      if (i > 0 && i % 4 === 0) token += "-";
      token += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setSettings({ ...settings, apiToken: token });
  };

  const handleSaveSettings = () => {
    setSaveAnimation(true);
    setTimeout(() => setSaveAnimation(false), 2000);
  };

  const handleRevertSettings = () => {
    setSettings(defaultSettings);
  };

  const toggleExportFormat = (fmt: string) => {
    const key = fmt.split(' ')[0] as keyof typeof settings.exportFormats;
    setSettings({
      ...settings,
      exportFormats: {
        ...settings.exportFormats,
        [key]: !settings.exportFormats[key]
      }
    });
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 selection:bg-blue-500/30">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentQuota={usedQuota} 
        totalQuota={totalQuota} 
      />
      
      <main className="flex-1 flex flex-col min-w-0 bg-[#070708]">
        <DashboardHeader hasAlert={quotaAlert} onBuyClick={handleBuyButtonClick} onNavigate={setActiveTab} />
        
        <div className="flex-1 overflow-hidden relative">
          {/* USER MODAL */}
          {isUserModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-8 space-y-6 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Plus size={20} className="text-blue-500" />
                    Yeni Kullanıcı Ekle
                  </h3>
                  <button onClick={() => setIsUserModalOpen(false)} className="text-zinc-500 hover:text-white transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleAddUser} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Tam İsim</label>
                    <input 
                      autoFocus
                      type="text" 
                      placeholder="Örn: Ahmet Yılmaz"
                      required
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                      value={newUser.name}
                      onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">E-posta Adresi</label>
                    <input 
                      type="email" 
                      placeholder="örn: a.yilmaz@oem.com"
                      required
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                      value={newUser.email}
                      onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Yetki Rolü</label>
                    <select 
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-200 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer"
                      value={newUser.role}
                      onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                    >
                      <option value="Admin">Admin (Tam Yetki)</option>
                      <option value="Engineer">Engineer (Tasarım/Analiz)</option>
                      <option value="Viewer">Viewer (Sadece İzleyici)</option>
                    </select>
                  </div>
                  <div className="pt-4 flex gap-3">
                    <button 
                      type="button" 
                      onClick={() => setIsUserModalOpen(false)}
                      className="flex-1 px-6 py-3 bg-zinc-800 rounded-xl text-sm font-bold text-zinc-400 hover:text-white transition-all"
                    >
                      İptal
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 px-6 py-3 bg-blue-600 rounded-xl text-sm font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-900/20 transition-all"
                    >
                      Kullanıcıyı Kaydet
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* PAYMENT MODAL */}
          {isPaymentModalOpen && (
             <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
                <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                   <div className="p-8 border-b border-zinc-800 flex justify-between items-center bg-gradient-to-r from-blue-600/5 to-transparent">
                      <div>
                         <h3 className="text-xl font-bold text-white flex items-center gap-3">
                            <CardIcon size={24} className="text-blue-500" />
                            Güvenli Ödeme
                         </h3>
                         <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">SaaS Kota Satın Alım Paneli</p>
                      </div>
                      <button onClick={() => setIsPaymentModalOpen(false)} className="p-2 hover:bg-zinc-800 rounded-xl transition-colors">
                         <X size={20} className="text-zinc-500" />
                      </button>
                   </div>
                   
                   <form onSubmit={confirmPayment} className="p-8 space-y-6">
                      <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 space-y-4 mb-8">
                         <div className="flex justify-between items-center">
                            <span className="text-xs font-medium text-zinc-400">Seçilen Paket:</span>
                            <span className="text-sm font-bold text-white">{pendingPackage?.units} GPU Units</span>
                         </div>
                         <div className="flex justify-between items-center pt-4 border-t border-zinc-900">
                            <span className="text-sm font-bold text-zinc-300 uppercase tracking-widest">Ödenecek Tutar:</span>
                            <span className="text-2xl font-mono font-bold text-emerald-400">${pendingPackage?.price.toFixed(2)}</span>
                         </div>
                      </div>

                      <div className="space-y-4">
                         <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Kart Üzerindeki İsim</label>
                            <input 
                               type="text" 
                               required
                               placeholder="Ad Soyad"
                               className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-medium text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-zinc-700"
                               value={cardData.holder}
                               onChange={(e) => setCardData({...cardData, holder: e.target.value})}
                            />
                         </div>
                         <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Kart Numarası</label>
                            <div className="relative">
                               <input 
                                  type="text" 
                                  required
                                  maxLength={19}
                                  placeholder="0000 0000 0000 0000"
                                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-zinc-700"
                                  value={cardData.number}
                                  onChange={(e) => setCardData({...cardData, number: e.target.value.replace(/\W/gi, '').replace(/(.{4})/g, '$1 ').trim()})}
                               />
                               <CardIcon size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                            </div>
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                               <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">S.K. Tarihi</label>
                               <input 
                                  type="text" 
                                  required
                                  maxLength={5}
                                  placeholder="AA/YY"
                                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-zinc-700 text-center"
                                  value={cardData.expiry}
                                  onChange={(e) => setCardData({...cardData, expiry: e.target.value.replace(/\W/gi, '').replace(/(.{2})/g, '$1/').replace(/\/$/, '')})}
                               />
                            </div>
                            <div className="space-y-1.5">
                               <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">CVV</label>
                               <input 
                                  type="password" 
                                  required
                                  maxLength={3}
                                  placeholder="***"
                                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm font-mono text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all placeholder:text-zinc-700 text-center"
                                  value={cardData.cvv}
                                  onChange={(e) => setCardData({...cardData, cvv: e.target.value})}
                               />
                            </div>
                         </div>
                      </div>

                      <div className="pt-6">
                         <button 
                            type="submit"
                            disabled={isProcessingPayment}
                            className={`w-full py-4 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-3 transition-all active:scale-[0.98] ${isProcessingPayment ? 'bg-zinc-800 cursor-not-allowed text-zinc-500' : 'bg-blue-600 hover:bg-blue-500 shadow-[0_0_25px_rgba(37,99,235,0.3)]'}`}
                         >
                            {isProcessingPayment ? (
                               <>
                                  <RefreshCcw size={18} className="animate-spin" />
                                  İşlem Doğrulanıyor...
                               </>
                            ) : (
                               <>
                                  <ShieldCheck size={18} />
                                  Ödemeyi Onayla ve Kotayı Tanımla
                               </>
                            )}
                         </button>
                         <div className="mt-4 flex items-center justify-center gap-2 text-[9px] text-zinc-600 font-bold uppercase tracking-widest">
                            <Lock size={10} />
                            256-Bit SSL Uçtan Uca Şifreleme
                         </div>
                      </div>
                   </form>
                </div>
             </div>
          )}

          {/* MATERIAL INFO MODAL */}
          {selectedInfoMaterial && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setInfoMaterialId(null)}>
              <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
                <div className="p-8 border-b border-zinc-800 bg-gradient-to-r from-blue-600/10 to-transparent flex justify-between items-start">
                   <div>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/30 rounded text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                           {selectedInfoMaterial.oem} Spec
                        </div>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border ${selectedInfoMaterial.evSuitability === 'Elite' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
                          {selectedInfoMaterial.evSuitability} Sınıfı
                        </span>
                      </div>
                      <h3 className="text-3xl font-bold text-white tracking-tight">{selectedInfoMaterial.name}</h3>
                      <p className="text-zinc-500 text-sm mt-2 leading-relaxed max-w-md">
                        {selectedInfoMaterial.description}
                      </p>
                   </div>
                   <button onClick={() => setInfoMaterialId(null)} className="p-2 text-zinc-500 hover:text-white transition-colors bg-zinc-800 rounded-lg">
                     <X size={20} />
                   </button>
                </div>
                
                <div className="p-8 grid grid-cols-2 gap-8 bg-zinc-900/50">
                   <div className="space-y-6">
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] flex items-center gap-2">
                           <BarChart3 size={12} className="text-blue-500" /> Mukavemet Analizi
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                              <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Akma (Yield)</p>
                              <p className="text-xl font-mono font-bold text-white">{selectedInfoMaterial.yield} <span className="text-[10px] font-normal text-zinc-500">MPa</span></p>
                           </div>
                           <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                              <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Çekme (Tensile)</p>
                              <p className="text-xl font-mono font-bold text-white">{selectedInfoMaterial.tensile} <span className="text-[10px] font-normal text-zinc-500">MPa</span></p>
                           </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] flex items-center gap-2">
                           <Scale size={12} className="text-blue-500" /> Kütle Parametreleri
                        </h4>
                        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex items-center justify-between">
                            <div>
                               <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Optimum Aralık</p>
                               <p className="text-lg font-mono font-bold text-zinc-300">{selectedInfoMaterial.minWeight} - {selectedInfoMaterial.maxWeight} <span className="text-xs">KG</span></p>
                            </div>
                            <div className="text-right">
                               <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Menzil Katkı Potansiyeli</p>
                               <div className="flex gap-1">
                                  {[1,2,3,4,5].map(star => (
                                    <div key={star} className={`w-1.5 h-1.5 rounded-full ${star <= selectedInfoMaterial.suitabilityRank ? 'bg-amber-400 shadow-[0_0_5px_rgba(251,191,36,0.5)]' : 'bg-zinc-800'}`}></div>
                                  ))}
                               </div>
                            </div>
                        </div>
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] flex items-center gap-2">
                           <Coins size={12} className="text-emerald-500" /> Ekonomik Etki
                        </h4>
                        <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/20">
                           <div className="flex justify-between items-center mb-2">
                              <p className="text-xs font-bold text-zinc-300">Stok & Hammadde Maliyeti</p>
                              <p className="text-lg font-mono font-bold text-emerald-400">x{selectedInfoMaterial.costImpact.toFixed(1)}</p>
                           </div>
                           <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500" style={{ width: `${(selectedInfoMaterial.costImpact / 6) * 100}%` }}></div>
                           </div>
                           <p className="text-[9px] text-zinc-500 mt-2 italic leading-tight">
                              *DP600 referansına göre birim kütle başı maliyet katsayısıdır.
                           </p>
                        </div>
                      </div>

                      <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800 space-y-4">
                         <div className="flex items-center gap-3 text-blue-400">
                            <ShieldCheck size={18} />
                            <p className="text-xs font-bold uppercase tracking-widest">OEM Uyumluluk</p>
                         </div>
                         <p className="text-[11px] text-zinc-400 leading-relaxed">
                            Bu malzeme, {selectedInfoMaterial.oem} Global Standartları ve VDA 6.3 Euro Spec yönergelerine göre sertifikalandırılmıştır. OptiForge motoru, bu materyal için %98.4 simülasyon doğruluğu sunar.
                         </p>
                         <button className="w-full py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] font-bold text-zinc-400 hover:text-white hover:border-blue-500 transition-all flex items-center justify-center gap-2">
                            <ExternalLink size={12} /> Teknik Veri Föyleri (.PDF)
                         </button>
                      </div>
                   </div>
                </div>
                
                <div className="p-4 bg-zinc-950 flex justify-end gap-3 border-t border-zinc-800">
                   <button 
                    onClick={() => { selectMaterial(selectedInfoMaterial.id); setInfoMaterialId(null); }}
                    className="px-8 py-2.5 bg-blue-600 rounded-xl text-xs font-bold text-white hover:bg-blue-500 transition-all shadow-lg active:scale-95"
                   >
                     Bu Malzemeyi Seç ve Uygula
                   </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'dashboard' ? (
            <div className="h-full grid grid-cols-12 animate-in fade-in duration-500">
              <section className="col-span-3 border-r border-zinc-900 flex flex-col bg-zinc-950/40">
                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                  <header className="flex items-center justify-between pb-2 border-b border-zinc-900">
                    <div className="flex items-center gap-2">
                      <Layers size={16} className="text-blue-500" />
                      <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Tasarım Forge</h3>
                    </div>
                  </header>
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Aktif Malzeme</label>
                      <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg flex justify-between items-center group cursor-pointer hover:border-blue-500/50 transition-all" onClick={() => setActiveTab('materials')}>
                        <div>
                          <p className="text-xs font-medium text-white">{currentMaterial.name}</p>
                          <p className="text-[10px] text-zinc-500 mt-0.5">{currentMaterial.oem} Spec</p>
                        </div>
                        <ArrowRight size={14} className="text-zinc-600 group-hover:text-blue-500 transition-colors" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Hedef Kütle (KG)</label>
                        <span className="text-xs font-mono text-blue-400">{params.targetWeight.toFixed(1)} KG</span>
                      </div>
                      <input 
                        type="range" 
                        min={currentMaterial.minWeight} 
                        max={currentMaterial.maxWeight} 
                        step="0.1" 
                        value={params.targetWeight} 
                        onChange={(e) => setParams({ ...params, targetWeight: parseFloat(e.target.value) })} 
                        className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                      />
                      <div className="flex justify-between text-[9px] text-zinc-600 font-mono">
                        <span>MIN: {currentMaterial.minWeight} KG</span>
                        <span>MAX: {currentMaterial.maxWeight} KG</span>
                      </div>
                    </div>
                    <div className="pt-4 space-y-3 border-t border-zinc-900">
                      <button 
                        onClick={handleOptimize} 
                        disabled={result.status === 'processing' || remainingQuota <= 0} 
                        className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-600 font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(37,99,235,0.2)] active:scale-95 transition-all"
                      >
                        <Play size={18} fill="currentColor" />
                        <span className="uppercase tracking-widest text-[10px]">
                          {remainingQuota <= 0 ? 'Kota Yetersiz' : 'Tasarımı Sentezle'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <section className="col-span-6 flex flex-col relative bg-zinc-950">
                <ThreeViewer status={result.status} isValidating={isValidating} compareMode={compareMode} />
                <div className="absolute bottom-20 right-6 flex flex-col gap-2">
                   <button onClick={() => setCompareMode(!compareMode)} className={`p-3 rounded-xl border transition-all ${compareMode ? 'bg-blue-600 border-blue-400 text-white shadow-lg' : 'bg-black/40 border-white/10 text-zinc-400 hover:bg-black/60'}`}>
                      <SplitSquareVertical size={20} />
                   </button>
                </div>
              </section>

              <section className="col-span-3 border-l border-zinc-900 flex flex-col bg-zinc-950/40 p-6 space-y-6">
                <header className="flex items-center gap-2 pb-4 border-b border-zinc-900">
                  <Activity size={16} className="text-amber-500" />
                  <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Performans KPI</h3>
                </header>
                
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 shadow-lg group hover:border-blue-500/30 transition-all cursor-default">
                   <div className="flex justify-between items-center mb-2">
                      <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Kütle Tasarrufu</p>
                      <Scale size={14} className="text-blue-500" />
                   </div>
                   <p className="text-3xl font-mono font-bold text-white">{activeReduction.toFixed(1)}%</p>
                   <p className="text-[10px] text-zinc-500 mt-1 font-mono">-{weightSavingsKg.toFixed(2)} KG</p>
                </div>

                <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 shadow-lg group hover:border-amber-500/30 transition-all cursor-pointer" onClick={() => setActiveTab('analytics')}>
                   <div className="flex justify-between items-center mb-2">
                      <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Menzil Katkısı</p>
                      <TrendingUp size={14} className="text-amber-500" />
                   </div>
                   <p className="text-3xl font-mono font-bold text-amber-400">+{rangeGain.toFixed(2)} KM</p>
                </div>

                <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-5 space-y-4">
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase">Doğrulama Güveni</p>
                    <ShieldCheck size={14} className={result.status === 'completed' ? 'text-emerald-500' : 'text-zinc-700'} />
                  </div>
                  <p className="text-2xl font-mono font-bold text-white">
                    {result.status === 'completed' ? (result.confidenceScore * 100).toFixed(1) : '--.--'}%
                  </p>
                </div>
              </section>
            </div>
          ) : activeTab === 'materials' ? (
            <div className="h-full p-8 overflow-y-auto animate-in fade-in duration-500">
              <div className="max-w-6xl mx-auto space-y-8">
                <header className="flex justify-between items-end border-b border-zinc-800 pb-6">
                  <div>
                    <div className="flex items-center gap-3 mb-2 text-blue-500">
                      <Database size={24} />
                      <h2 className="text-3xl font-bold tracking-tight text-white">OEM Malzeme Kütüphanesi</h2>
                    </div>
                    <p className="text-zinc-500 text-sm">EA menzil hedeflerine uyumlu materyaller.</p>
                  </div>
                </header>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                  {MATERIALS.map((mat) => (
                    <div 
                      key={mat.id} 
                      className={`relative overflow-hidden group p-6 rounded-2xl border transition-all cursor-pointer ${params.material === mat.id ? 'bg-blue-600/10 border-blue-500 shadow-2xl ring-1 ring-blue-500/20' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'}`}
                      onClick={() => selectMaterial(mat.id)}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors pr-8">{mat.name}</h4>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setInfoMaterialId(mat.id); }}
                          className="absolute top-6 right-6 p-2 bg-zinc-800/80 rounded-lg text-zinc-500 hover:text-blue-400 hover:bg-zinc-800 transition-all z-10"
                        >
                           <Info size={16} />
                        </button>
                      </div>
                      
                      <div className="flex justify-between items-center mb-4">
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">{mat.oem}</p>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold border ${mat.evSuitability === 'Elite' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}`}>
                          {mat.evSuitability}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 border-t border-zinc-800 pt-4">
                        <div>
                          <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Akma Mukavemeti</p>
                          <p className="text-sm font-mono font-bold text-zinc-200">{mat.yield} MPa</p>
                        </div>
                        <div>
                          <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">Tasarım Aralığı</p>
                          <p className="text-[10px] font-mono font-bold text-zinc-400">{mat.minWeight}-{mat.maxWeight} KG</p>
                        </div>
                      </div>
                      {params.material === mat.id && (
                        <div className="absolute bottom-4 right-4 text-blue-500">
                          <CheckCircle2 size={16} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : activeTab === 'analytics' ? (
            <div className="h-full p-10 overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="max-w-6xl mx-auto space-y-10">
                <header className="flex justify-between items-start border-b border-zinc-800 pb-8">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
                        <Activity size={24} />
                      </div>
                      <h2 className="text-4xl font-bold tracking-tight text-white">Verimlilik Analizi</h2>
                    </div>
                    <p className="text-zinc-500 font-medium">
                      Aktif Yapılandırma: <span className="text-blue-400">{currentMaterial.name}</span> | <span className="text-zinc-300 font-mono text-xs uppercase">{params.automotiveStandard}</span>
                    </p>
                  </div>
                  <button className="flex items-center gap-2 px-6 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm font-bold text-zinc-300 hover:border-blue-500 hover:text-white transition-all">
                    <Download size={18} />
                    PDF Raporu Dışa Aktar
                  </button>
                </header>

                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-12 lg:col-span-7 space-y-8">
                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-8 space-y-8 relative overflow-hidden">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-2">
                          <Scale size={20} className="text-blue-500" />
                          Ağırlık Karşılaştırma Analizi
                        </h3>
                        <span className="text-xs font-mono text-zinc-500">REFERANS: {traditionalWeight} KG</span>
                      </div>
                      <div className="grid grid-cols-2 gap-12">
                        <div className="h-[220px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weightData}>
                              <XAxis dataKey="name" stroke="#52525b" fontSize={10} axisLine={false} tickLine={false} />
                              <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }} />
                              <Bar dataKey="weight" radius={[4, 4, 0, 0]} barSize={60}>
                                {weightData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="flex flex-col justify-center space-y-6">
                          <div className="space-y-1">
                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Kütle Kazancı</p>
                            <p className="text-6xl font-mono font-bold text-emerald-400">-{activeReduction.toFixed(1)}%</p>
                            <p className="text-sm font-mono text-zinc-400">({weightSavingsKg.toFixed(2)} KG Tasarruf)</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-8 flex items-center justify-between group overflow-hidden relative transition-all hover:bg-emerald-500/10">
                      <div className="absolute -right-6 -bottom-6 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Leaf size={180} />
                      </div>
                      <div className="space-y-4 relative z-10">
                        <h3 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-2">
                          <Leaf size={20} className="text-emerald-500" />
                          LCA Emisyon Tasarrufu
                        </h3>
                        <div className="flex items-baseline gap-4">
                          <p className="text-5xl font-mono font-bold text-emerald-400">{carbonSavingsTons.toFixed(3)}</p>
                          <p className="text-xl font-bold text-zinc-300 uppercase tracking-widest">Ton CO2</p>
                        </div>
                        <p className="text-xs text-zinc-500 leading-relaxed max-w-sm font-medium italic">
                          "Bu ağırlık hafifletme sayesinde aracın 200.000 KM kullanım ömrü boyunca engellenen karbon salımı projeksiyonu."
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-12 lg:col-span-5 space-y-8">
                    <div className="bg-gradient-to-br from-zinc-900 to-[#0c0c0e] border border-zinc-800 rounded-2xl p-8 flex flex-col items-center text-center space-y-6 relative group">
                      <div className="absolute top-4 left-4">
                        <Battery size={20} className="text-amber-500" />
                      </div>
                      <div className="w-52 h-52 relative flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full border-[8px] border-zinc-800"></div>
                        <div className="absolute inset-0 rounded-full border-[8px] border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.1)]"></div>
                        <div className="text-center z-10">
                          <p className="text-5xl font-mono font-bold text-white">+{rangeGain.toFixed(2)}</p>
                          <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mt-1">Ekstra Menzil (KM)</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-600/5 border border-blue-500/20 rounded-2xl p-8 space-y-6 hover:bg-blue-600/10 transition-all">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                          <PackageCheck size={18} className="text-blue-500" />
                          Stok Avantajı Raporu
                        </h3>
                        <span className="text-[10px] bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-full font-bold border border-blue-500/20 uppercase">
                          KPI: +{daysSaved} Days Saved
                        </span>
                      </div>

                      <div className="space-y-5">
                        <div className="flex items-center gap-4">
                           <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                             <Clock size={20} className="text-zinc-500" />
                           </div>
                           <div>
                             <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">Onay Süresi Kazanımı</p>
                             <p className="text-lg font-bold text-white font-mono">{daysSaved} İş Günü</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                             <Coins size={20} className="text-emerald-500" />
                           </div>
                           <div>
                             <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">Finansal Kazanım (Stok)</p>
                             <p className="text-lg font-bold text-emerald-400 font-mono">${totalStockSavings}</p>
                           </div>
                        </div>
                      </div>
                      <p className="text-[10px] text-zinc-500 italic leading-tight">
                        "Tasarım hızı ve onay döngülerindeki kısalma sayesinde azalan stok bağlılık maliyeti."
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'gpu' ? (
            <div className="h-full p-10 overflow-y-auto animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="max-w-6xl mx-auto space-y-10">
                <header className="flex justify-between items-start border-b border-zinc-800 pb-8">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${quotaAlert ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                        <Cpu size={24} />
                      </div>
                      <h2 className="text-4xl font-bold tracking-tight text-white">GPU İşleme & Kota</h2>
                    </div>
                    <p className="text-zinc-500 font-medium">H100-SXM Cluster Durumu: <span className={quotaAlert ? 'text-red-400' : 'text-emerald-400'}>Aktif & Stabil</span></p>
                  </div>
                  <div className="flex gap-4 items-center">
                    {purchaseAnimation && (
                      <span className="text-emerald-400 text-xs font-bold flex items-center gap-1 animate-bounce">
                        <Check size={14} /> Kota Tanımlandı
                      </span>
                    )}
                    <button 
                      onClick={() => packagesRef.current?.scrollIntoView({ behavior: 'smooth' })}
                      className="flex items-center gap-2 px-6 py-3 bg-blue-600 border border-blue-500 rounded-xl text-sm font-bold text-white hover:bg-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.3)] transition-all active:scale-95"
                    >
                      <CreditCard size={18} />
                      Kota Satın Al
                    </button>
                  </div>
                </header>

                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-12 lg:col-span-8 space-y-8">
                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-8 grid grid-cols-3 gap-8">
                      <div className="space-y-2">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Kullanılan Kota</p>
                        <p className="text-3xl font-mono font-bold text-white">{usedQuota.toFixed(1)} <span className="text-sm font-normal text-zinc-500">units</span></p>
                        <div className="h-1 w-full bg-zinc-800 rounded-full mt-4">
                           <div className={`h-full rounded-full transition-all duration-1000 ${quotaAlert ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: `${(usedQuota/totalQuota)*100}%` }}></div>
                        </div>
                      </div>
                      <div className="space-y-2 border-l border-zinc-800 pl-8">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Kalan Kota</p>
                        <p className="text-3xl font-mono font-bold text-blue-400">{remainingQuota.toFixed(1)} <span className="text-sm font-normal text-zinc-500">units</span></p>
                        <p className="text-[10px] text-zinc-600 font-medium mt-4">Sıradaki yenileme: 01.06.2024</p>
                      </div>
                      <div className="space-y-2 border-l border-zinc-800 pl-8">
                        <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Toplam Harcama</p>
                        {/* Dynamic Total Spending based on actual purchases */}
                        <p className="text-3xl font-mono font-bold text-emerald-400">${totalSpent.toFixed(2)}</p>
                        <p className="text-[10px] text-emerald-500/60 font-medium mt-4 flex items-center gap-1">
                          <ChevronUp size={12} /> {(totalSpent / (totalSpent - (pendingPackage?.price || 15)) * 100 - 100).toFixed(0)}% vs geçen ay
                        </p>
                      </div>
                    </div>

                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl overflow-hidden">
                       <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                          <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                            <History size={18} className="text-zinc-500" />
                            Tüketim Geçmişi
                          </h3>
                       </div>
                       <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                             <thead className="bg-zinc-900/60 text-zinc-500 uppercase font-bold tracking-tighter">
                                <tr>
                                   <th className="px-6 py-4">İşlem ID</th>
                                   <th className="px-6 py-4">Proje</th>
                                   <th className="px-6 py-4">Malzeme</th>
                                   <th className="px-6 py-4">Süre</th>
                                   <th className="px-6 py-4 text-right">Kota (U)</th>
                                </tr>
                             </thead>
                             <tbody className="divide-y divide-zinc-800/50">
                                {consumptionHistory.map((entry) => (
                                   <tr key={entry.id} className="hover:bg-zinc-800/30 transition-colors">
                                      <td className="px-6 py-4 font-mono text-zinc-400">{entry.id}</td>
                                      <td className="px-6 py-4">
                                         <p className="font-bold text-white leading-none mb-1">{entry.project}</p>
                                         <p className="text-[10px] text-zinc-500">{entry.engineer}</p>
                                      </td>
                                      <td className="px-6 py-4 font-medium text-zinc-300">{entry.material}</td>
                                      <td className="px-6 py-4 text-zinc-500">{entry.duration}s</td>
                                      <td className="px-6 py-4 text-right font-mono font-bold text-blue-400">-{entry.quotaUsed.toFixed(1)}</td>
                                   </tr>
                                ))}
                             </tbody>
                          </table>
                       </div>
                    </div>
                  </div>

                  <div className="col-span-12 lg:col-span-4 space-y-8" ref={packagesRef}>
                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
                      <h3 className="text-sm font-bold text-white uppercase tracking-widest">Kota Paketleri</h3>
                      <div className="space-y-3">
                         {[
                           { units: 100, price: 45, label: 'Starter' },
                           { units: 500, price: 199, label: 'Standard', popular: true },
                           { units: 1000, price: 349, label: 'Enterprise' }
                         ].map((pkg) => (
                           <button 
                             key={pkg.units}
                             onClick={() => startPurchaseQuota(pkg)}
                             className={`w-full p-4 rounded-xl border flex justify-between items-center transition-all group active:scale-95 ${pkg.popular ? 'bg-blue-600/10 border-blue-500 shadow-lg' : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'}`}
                           >
                              <div className="text-left">
                                 <p className="text-xs font-bold text-white flex items-center gap-2">
                                   {pkg.units} GPU Units
                                   {pkg.popular && <span className="text-[8px] bg-blue-500 text-white px-1.5 py-0.5 rounded-full uppercase">Popular</span>}
                                 </p>
                                 <p className="text-[10px] text-zinc-500">{pkg.label} plan</p>
                              </div>
                              <div className="text-right">
                                 <p className="text-sm font-mono font-bold text-white">${pkg.price}</p>
                                 <p className="text-[9px] text-zinc-600">Satın Al</p>
                              </div>
                           </button>
                         ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'settings' ? (
            <div className="h-full p-10 overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="max-w-6xl mx-auto space-y-10">
                <header className="flex justify-between items-start border-b border-zinc-800 pb-8">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-zinc-900 rounded-lg text-blue-500 border border-zinc-800">
                        <Settings size={24} />
                      </div>
                      <h2 className="text-4xl font-bold tracking-tight text-white">Yapılandırma</h2>
                    </div>
                    <p className="text-zinc-500 font-medium">Kurumsal yönetim ve teknik sistem ayarları paneli.</p>
                  </div>
                  <div className="flex gap-3 items-center">
                     {saveAnimation && (
                       <span className="text-emerald-400 text-xs font-bold flex items-center gap-1 animate-pulse">
                         <CheckCircle size={14} /> Ayarlar Güncellendi
                       </span>
                     )}
                     <button 
                        onClick={handleRevertSettings}
                        className="px-6 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-bold text-zinc-300 hover:text-white transition-all flex items-center gap-2 active:scale-95"
                      >
                        <RefreshCcw size={14} /> Varsayılana Dön
                     </button>
                     <button 
                        onClick={handleSaveSettings}
                        className="px-6 py-2.5 bg-blue-600 rounded-xl text-xs font-bold text-white hover:bg-blue-500 transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)] flex items-center gap-2 active:scale-95"
                      >
                        <Save size={14} /> Kaydet ve Uygula
                     </button>
                  </div>
                </header>

                <div className="grid grid-cols-12 gap-8">
                  {/* KULLANICI YÖNETİMİ */}
                  <div className="col-span-12 lg:col-span-8 space-y-6">
                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
                      <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/20">
                        <div className="flex items-center gap-2">
                          <Users size={18} className="text-blue-500" />
                          <h3 className="text-sm font-bold text-white uppercase tracking-widest">Kullanıcı ve Rol Yönetimi</h3>
                        </div>
                        <button 
                          onClick={() => setIsUserModalOpen(true)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 border border-blue-500/30 rounded-lg text-[10px] font-bold text-blue-400 hover:bg-blue-600/20 transition-all"
                        >
                          <Plus size={14} /> Yeni Kullanıcı
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-zinc-900/60 text-zinc-500 uppercase font-bold tracking-tighter">
                            <tr>
                              <th className="px-6 py-4">İsim & E-posta</th>
                              <th className="px-6 py-4">Rol</th>
                              <th className="px-6 py-4">Durum</th>
                              <th className="px-6 py-4 text-right">Aksiyon</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800/50">
                            {users.map((user) => (
                              <tr key={user.id} className="hover:bg-zinc-800/30 transition-colors group/row">
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] font-bold text-zinc-400">
                                      {user.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div>
                                      <p className="font-bold text-white leading-none mb-1">{user.name}</p>
                                      <p className="text-[10px] text-zinc-500 font-mono">{user.email}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                    user.role === 'Admin' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                                    user.role === 'Engineer' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                    'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
                                  }`}>
                                    {user.role}
                                  </span>
                                </td>
                                <td className="px-6 py-4">
                                  <button 
                                    onClick={() => toggleUserStatus(user.id)}
                                    className="flex items-center gap-1.5 hover:bg-zinc-800 p-1 rounded-md transition-all"
                                  >
                                    <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'Active' ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-zinc-600'}`}></div>
                                    <span className="text-[10px] text-zinc-400">{user.status}</span>
                                  </button>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex justify-end gap-2 text-zinc-500 opacity-0 group-hover/row:opacity-100 transition-opacity">
                                    <button className="p-1 hover:text-blue-400 transition-colors"><Edit3 size={14} /></button>
                                    <button 
                                      onClick={() => deleteUser(user.id)}
                                      className="p-1 hover:text-red-400 transition-colors"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
                       <div className="flex items-center gap-2 border-b border-zinc-800 pb-4">
                         <Key size={18} className="text-amber-500" />
                         <h3 className="text-sm font-bold text-white uppercase tracking-widest">Entegrasyon ve API Güvenliği</h3>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="space-y-4">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Dışa Aktarma (Export) Formatları</label>
                            <div className="space-y-2">
                               {['STEP (.step)', 'STL (.stl)', 'IGES (.iges)'].map((fmt, i) => (
                                 <label key={i} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl cursor-pointer hover:border-zinc-700 transition-all group">
                                    <span className="text-xs font-medium text-zinc-300">{fmt}</span>
                                    <input 
                                      type="checkbox" 
                                      checked={settings.exportFormats[fmt.split(' ')[0] as keyof typeof settings.exportFormats]} 
                                      onChange={() => toggleExportFormat(fmt)}
                                      className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    />
                                 </label>
                               ))}
                            </div>
                         </div>
                         <div className="space-y-4">
                            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Entegrasyon Jetonu (Token)</label>
                            <div className="relative group/token">
                               <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
                               <input 
                                 type="text" 
                                 readOnly 
                                 value={settings.apiToken} 
                                 className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-xs font-mono text-zinc-400 focus:outline-none focus:border-blue-500/50 transition-all" 
                               />
                            </div>
                            <div className="flex gap-2">
                               <button 
                                  onClick={generateNewToken}
                                  className="flex-1 px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-[10px] font-bold text-zinc-300 hover:text-white transition-all active:scale-95"
                               >
                                Yeni Anahtar Üret
                               </button>
                               <button 
                                  onClick={() => window.open('https://api.optiforge.com/docs', '_blank')}
                                  className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-zinc-300 hover:text-white transition-all active:scale-95"
                               >
                                <Globe size={14} />
                               </button>
                            </div>
                            <p className="text-[9px] text-zinc-600 leading-tight">
                              Bu anahtar; SolidWorks ve AutoCAD eklentileri aracılığıyla OptiForge motoruna güvenli erişim sağlar.
                            </p>
                         </div>
                       </div>
                    </div>
                  </div>

                  {/* TEKNİK STANDARTLAR VE BİLDİRİMLER */}
                  <div className="col-span-12 lg:col-span-4 space-y-8">
                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
                      <div className="flex items-center gap-2 border-b border-zinc-800 pb-4">
                        <Shield size={18} className="text-emerald-500" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest">Proje & OEM Standartları</h3>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                           <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Varsayılan OEM Standartı</label>
                           <select 
                            value={settings.defaultOEM}
                            onChange={(e) => setSettings({...settings, defaultOEM: e.target.value})}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs font-medium text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer"
                           >
                             <option value="ford-spec">Ford WSS-M1 Global</option>
                             <option value="tofas-spec">Tofaş/Fiat 9.555 Özel</option>
                             <option value="vda">VDA 6.3 Euro Spec</option>
                           </select>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-zinc-950/50 border border-zinc-800 rounded-xl group transition-all hover:border-blue-500/20">
                           <div className="space-y-1">
                             <p className="text-xs font-bold text-white">Otomatik Tasarım Onayı</p>
                             <p className="text-[10px] text-zinc-600 leading-none">Simülasyon onayı gerekmeksizin işleme.</p>
                           </div>
                           <button 
                            onClick={() => setSettings({...settings, autoApproval: !settings.autoApproval})}
                            className={`w-10 h-5 rounded-full transition-all relative ${settings.autoApproval ? 'bg-blue-600' : 'bg-zinc-800'}`}
                           >
                             <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.autoApproval ? 'right-1' : 'left-1'}`}></div>
                           </button>
                        </div>
                      </div>
                    </div>

                    <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 space-y-6">
                       <div className="flex items-center gap-2 border-b border-zinc-800 pb-4">
                         <Bell size={18} className="text-blue-500" />
                         <h3 className="text-sm font-bold text-white uppercase tracking-widest">Akıllı Bildirimler</h3>
                       </div>

                       <div className="space-y-4">
                          {[
                            { id: 'email', label: 'E-posta Bildirimi', icon: <Mail size={14} />, desc: 'Haftalık raporlar ve kritik hatalar.' },
                            { id: 'sms', label: 'SMS Uyarısı', icon: <Smartphone size={14} />, desc: 'GPU kotası ve güvenlik ihlalleri.' },
                            { id: 'inApp', label: 'Dashboard Bildirimi', icon: <Bell size={14} />, desc: 'Gerçek zamanlı işlem durumları.' }
                          ].map((item) => (
                            <div key={item.id} className="flex items-start justify-between group cursor-pointer" onClick={() => setSettings({...settings, notifications: {...settings.notifications, [item.id]: !settings.notifications[item.id as keyof typeof settings.notifications]}})}>
                               <div className="flex gap-3">
                                  <div className={`mt-0.5 transition-colors ${settings.notifications[item.id as keyof typeof settings.notifications] ? 'text-blue-400' : 'text-zinc-500'}`}>{item.icon}</div>
                                  <div>
                                     <p className="text-xs font-bold text-zinc-300 leading-none mb-1">{item.label}</p>
                                     <p className="text-[10px] text-zinc-600">{item.desc}</p>
                                  </div>
                               </div>
                               <button 
                                className={`w-8 h-4 rounded-full transition-all relative shrink-0 pointer-events-none ${settings.notifications[item.id as keyof typeof settings.notifications] ? 'bg-blue-600' : 'bg-zinc-800'}`}
                               >
                                 <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${settings.notifications[item.id as keyof typeof settings.notifications] ? 'right-0.5' : 'left-0.5'}`}></div>
                               </button>
                            </div>
                          ))}
                       </div>

                       <div className="pt-4 border-t border-zinc-800">
                          <div className="flex justify-between items-center mb-2">
                             <p className="text-[10px] font-bold text-zinc-500 uppercase">Kritik Kota Eşiği</p>
                             <span className="text-xs font-mono font-bold text-blue-400">%{settings.criticalQuotaAlert}</span>
                          </div>
                          <input 
                            type="range" 
                            min="5" 
                            max="50" 
                            value={settings.criticalQuotaAlert} 
                            onChange={(e) => setSettings({...settings, criticalQuotaAlert: parseInt(e.target.value)})}
                            className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500" 
                          />
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-500 italic">
               Geliştirme aşamasındadır.
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
