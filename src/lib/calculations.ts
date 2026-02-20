export type MaterialType = 'basic' | 'standard' | 'premium';

export interface CostBreakdown {
  cement: number;
  steel: number;
  bricks: number;
  sand: number;
  labor: number;
  other: number;
}

export interface ProjectCostResult {
  totalCost: number;
  costPerSqFt: number;
  breakdown: CostBreakdown;
}

const MATERIAL_RATES: Record<MaterialType, number> = {
  basic: 1000,
  standard: 1600,
  premium: 2200,
};

const BREAKDOWN_PERCENTAGES = {
  cement: 0.18,
  steel: 0.25,
  bricks: 0.15,
  sand: 0.08,
  labor: 0.30,
  other: 0.04,
};

export function calculateProjectCost(
  plotSize: number,
  floors: number,
  materialType: MaterialType
): ProjectCostResult {
  const rate = MATERIAL_RATES[materialType];
  const totalCost = plotSize * floors * rate;
  const totalArea = plotSize * floors;

  const breakdown: CostBreakdown = {
    cement: Math.round(totalCost * BREAKDOWN_PERCENTAGES.cement),
    steel: Math.round(totalCost * BREAKDOWN_PERCENTAGES.steel),
    bricks: Math.round(totalCost * BREAKDOWN_PERCENTAGES.bricks),
    sand: Math.round(totalCost * BREAKDOWN_PERCENTAGES.sand),
    labor: Math.round(totalCost * BREAKDOWN_PERCENTAGES.labor),
    other: Math.round(totalCost * BREAKDOWN_PERCENTAGES.other),
  };

  return {
    totalCost: Math.round(totalCost),
    costPerSqFt: Math.round(totalCost / totalArea),
    breakdown,
  };
}

export const CONSTRUCTION_PHASES = {
  foundation: { label: 'Foundation', progress: 25 },
  structure: { label: 'Structure', progress: 50 },
  plaster: { label: 'Plaster', progress: 75 },
  finishing: { label: 'Finishing', progress: 100 },
} as const;

export type ConstructionPhase = keyof typeof CONSTRUCTION_PHASES;

export function getProgressFromPhase(phase: ConstructionPhase): number {
  return CONSTRUCTION_PHASES[phase].progress;
}
