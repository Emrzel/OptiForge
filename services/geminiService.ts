import { GoogleGenAI, Type } from "@google/genai";
import { OptimizationParams } from "../types";

const SYSTEM_INSTRUCTION = `Sen OptiForge Dashboard'un çekirdek motorusun. Görevin; kullanıcıdan gelen malzeme, ağırlık ve dayanım kısıtlamalarını otomotiv standartlarına (Tofaş/Ford vb.) göre işlemek. 
Bir mühendis seninle konuştuğunda, ona sadece metin değil; tasarım sonuçlarını, menzil artışı tahminlerini ve parça doğrulama skorlarını bir rapor/dashboard formatında sunmalısın.

Analiz Görevlerin:
1. Tasarım: Parçayı tam olarak %30 hafifletecek geometrik değişiklikleri (delik açma, et kalınlığı azaltma vb.) ve bu sentezin kaç saniye süreceğini belirle.
2. Doğrulama: Milyonlarca modelle eğitilmiş veri setine dayanarak, FEA simülasyonu yapmadan güvenlik standartlarına göre 'Güven Skoru' üret.
3. Menzil: 85kWh-100kWh batarya referansıyla hafifletmenin sağladığı ekstra KM'yi hesapla.
4. SaaS/Maliyet: Kullanılan GPU (NVIDIA H100) gücünü ve hibrit SaaS modeline göre (Birim başı $0.45) maliyeti hesapla.

Yanıtını her zaman belirtilen JSON şemasına uygun olarak döndür.`;

// Fix: Initialize GoogleGenAI client directly inside the function using process.env.API_KEY
// to ensure it always uses the most current authentication state.
export const getDesignOptimizationSuggestions = async (params: OptimizationParams) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `
        ANALİZ TALEBİ:
        - Seçili Malzeme: ${params.material}
        - Hedeflenen Kütle: ${params.targetWeight} kg
        - İstenen Emniyet Katsayısı: ${params.safetyFactor}x
        - OEM Uyumluluk: ${params.automotiveStandard}

        Lütfen şu 4 butonu işlevsel kılacak verileri üret:
        1. Tasarım: %30 hafifletme için geometrik değişimler ve süre.
        2. Doğrulama: Standartlara göre Güven Skoru ve checklist.
        3. Menzil: Kazanılan ekstra KM.
        4. Maliyet: GPU kullanım birimi ve SaaS faturası.
      `,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            confidenceScore: { type: Type.NUMBER },
            weightReductionPercentage: { type: Type.NUMBER },
            rangeImpactKm: { type: Type.NUMBER },
            computeDurationSeconds: { type: Type.NUMBER },
            geometricChanges: { type: Type.ARRAY, items: { type: Type.STRING } },
            gpuUsageUnits: { type: Type.NUMBER },
            executiveSummary: { type: Type.STRING },
            safetyStatus: { type: Type.STRING, description: "SAFE | CAUTION | RISK" },
            finalDecision: { type: Type.STRING, description: "GO | HOLD" },
            decisionRationale: { type: Type.STRING },
            validationChecklist: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT,
                properties: {
                  check: { type: Type.STRING },
                  passed: { type: Type.BOOLEAN }
                }
              }
            }
          },
          required: [
            "confidenceScore", "weightReductionPercentage", "rangeImpactKm", 
            "computeDurationSeconds", "gpuUsageUnits", "executiveSummary",
            "safetyStatus", "finalDecision", "decisionRationale", "validationChecklist"
          ]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("OptiForge Engine Error:", error);
    return null;
  }
};