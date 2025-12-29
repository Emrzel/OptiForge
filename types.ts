
export interface OptimizationParams {
  material: string;
  targetWeight: number;
  loadPoints: number;
  safetyFactor: number;
  automotiveStandard: string;
}

export interface OptimizationResult {
  confidenceScore: number;
  weightReduction: number;
  rangeImpact: number;
  estimatedCost: number;
  gpuUsage: number;
  geometryId: string;
  status: 'idle' | 'processing' | 'completed' | 'error';
}

export interface UsageMetric {
  timestamp: string;
  gpuHours: number;
  cost: number;
}

export interface ConsumptionEntry {
  id: string;
  engineer: string;
  project: string;
  material: string;
  duration: number;
  quotaUsed: number;
  timestamp: string;
  status: 'Success' | 'Processing' | 'Failed';
}
