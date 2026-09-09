// src/lib/pharmaEngine.ts

export interface GeneVariant {
  gene: string;
  phenotype: 'Poor' | 'Intermediate' | 'Normal' | 'Ultra-Rapid';
}

export interface DrugRiskResult {
  drug: string;
  gene: string;
  inheritedProbability: number; // Percentage
  riskStatus: 'SAFE' | 'WARNING' | 'CRITICAL';
  clinicalRecommendation: string;
}

export interface DrugDatabaseEntry {
  drug: string;
  gene: string;
  highRiskPhenotypes: Array<'Poor' | 'Ultra-Rapid'>;
  description: string;
}

export const PHARMA_DATABASE: DrugDatabaseEntry[] = [
  {
    drug: 'Clopidogrel (Plavix)',
    gene: 'CYP2C19',
    highRiskPhenotypes: ['Poor'],
    description: 'Reduced antiplatelet effect; risk of adverse cardiovascular events.'
  },
  {
    drug: 'Codeine',
    gene: 'CYP2D6',
    highRiskPhenotypes: ['Poor', 'Ultra-Rapid'],
    description: 'Poor metabolizers experience lack of efficacy; ultra-rapid metabolizers risk toxicity.'
  },
  {
    drug: 'Citalopram (Celexa)',
    gene: 'CYP2C19',
    highRiskPhenotypes: ['Poor', 'Ultra-Rapid'],
    description: 'Altered drug clearance; increased risk of toxicity or treatment failure.'
  },
  {
    drug: 'Fluorouracil (5-FU)',
    gene: 'DPYD',
    highRiskPhenotypes: ['Poor'],
    description: 'Severe, potentially life-threatening drug toxicity.'
  }
];

export const calculatePharmacogenomicRisk = (
  parentA: GeneVariant,
  parentB: GeneVariant,
  targetDrug: string
): DrugRiskResult => {
  const drugInfo = PHARMA_DATABASE.find((d) => d.drug === targetDrug) || PHARMA_DATABASE[0];

  const isRiskA = drugInfo.highRiskPhenotypes.includes(parentA.phenotype);
  const isRiskB = drugInfo.highRiskPhenotypes.includes(parentB.phenotype);

  let inheritedProb = 0;
  let riskStatus: 'SAFE' | 'WARNING' | 'CRITICAL' = 'SAFE';

  if (isRiskA && isRiskB) {
    inheritedProb = 100;
    riskStatus = 'CRITICAL';
  } else if (isRiskA || isRiskB) {
    inheritedProb = 50;
    riskStatus = 'WARNING';
  }

  return {
    drug: drugInfo.drug,
    gene: drugInfo.gene,
    inheritedProbability: inheritedProb,
    riskStatus,
    clinicalRecommendation:
      riskStatus === 'SAFE'
        ? 'Standard dosing regimen anticipated based on parental metabolizer profiles.'
        : `Inherited ${inheritedProb}% probability of altered ${drugInfo.gene} metabolism. ${drugInfo.description}`
  };
};