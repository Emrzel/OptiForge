
import React from 'react';
import { Layers, Activity, Cpu, Settings, Database } from 'lucide-react';

export const MATERIALS = [
  { 
    id: 'ford-cf-spec', 
    name: 'Carbon Fiber (Ford Spec-C)', 
    oem: 'Ford Performance',
    yield: 800, 
    tensile: 1200,
    evSuitability: 'Elite',
    suitabilityRank: 4,
    costImpact: 5.5,
    minWeight: 2.0,
    maxWeight: 6.0,
    description: 'Ultra hafif EA batarya muhafazaları için yüksek performanslı kompozit.'
  },
  { 
    id: 'ford-7075', 
    name: '7075 Aluminum (Ford WSS-M2)', 
    oem: 'Ford',
    yield: 503, 
    tensile: 572,
    evSuitability: 'Very High',
    suitabilityRank: 3,
    costImpact: 2.8,
    minWeight: 4.0,
    maxWeight: 9.0,
    description: 'Yüksek mukavemetli uçak sınıfı alüminyum. Ford EA şasi bileşenleri için optimize edilmiştir.'
  },
  { 
    id: 'ford-dp600', 
    name: 'DP600 (Ford WSS-M1)', 
    oem: 'Ford',
    yield: 350, 
    tensile: 600,
    evSuitability: 'High',
    suitabilityRank: 2,
    costImpact: 1.2,
    minWeight: 7.0,
    maxWeight: 11.0,
    description: 'Yüksek dayanımlı çift fazlı çelik, kaza güvenliği parçaları için ideal.'
  },
  { 
    id: 'tofas-fep04', 
    name: 'FeP04 (Tofaş Standart Çelik)', 
    oem: 'Tofaş/Fiat',
    yield: 210, 
    tensile: 350,
    evSuitability: 'Medium',
    suitabilityRank: 1,
    costImpact: 1.0,
    minWeight: 9.0,
    maxWeight: 13.0,
    description: 'Şasi ve gövde parçaları için standart derin çekme çeliği.'
  },
  { 
    id: 'tofas-alsi7', 
    name: 'AlSi7Mg (Tofaş Alüminyum)', 
    oem: 'Tofaş/Fiat',
    yield: 190, 
    tensile: 260,
    evSuitability: 'Very High',
    suitabilityRank: 3,
    costImpact: 2.1,
    minWeight: 5.0,
    maxWeight: 10.0,
    description: 'Döküm süspansiyon parçaları için optimize edilmiş hafif alaşım.'
  }
].sort((a, b) => {
  // Sort by suitability rank first (desc) then by yield (desc)
  if (b.suitabilityRank !== a.suitabilityRank) {
    return b.suitabilityRank - a.suitabilityRank;
  }
  return b.yield - a.yield;
});

export const STANDARDS = [
  { id: 'vda', name: 'VDA 6.3 (Alman)', group: 'OEM' },
  { id: 'sae', name: 'SAE J2340', group: 'Global' },
  { id: 'tofas-spec', name: 'Tofaş/Fiat 9.555', group: 'Özel' },
  { id: 'ford-spec', name: 'Ford WSS-M1', group: 'Özel' }
];

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Tasarım Forge', icon: <Layers size={20} /> },
  { id: 'materials', label: 'Malzeme Kütüphanesi', icon: <Database size={20} /> },
  { id: 'analytics', label: 'Verimlilik Analizi', icon: <Activity size={20} /> },
  { id: 'gpu', label: 'GPU İşleme', icon: <Cpu size={20} /> },
  { id: 'settings', label: 'Yapılandırma', icon: <Settings size={20} /> }
];
