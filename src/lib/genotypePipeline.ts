// src/lib/genotypePipeline.ts

export interface FacialMetrics {
  foreheadHeight: number;
  eyeSpacingRatio: number;
  jawAngle: number;
}

export interface GenotypeConditioning {
  promptString: string;
  latentSeeds: {
    hairTexture: string;
    eyeShape: string;
    jawStructure: string;
  };
}

export const buildGenotypeConditioning = (metrics: FacialMetrics): GenotypeConditioning => {
  const hairTexture = metrics.foreheadHeight > 0.9 ? 'wavy, dense' : 'straight, fine';
  const eyeShape = metrics.eyeSpacingRatio > 0.55 ? 'round, wide-set' : 'almond, narrow-set';
  const jawStructure = metrics.jawAngle < 110 ? 'prominent angular jawline' : 'soft oval jawline';

  const promptString = `High-resolution studio portrait of offspring, ${hairTexture} hair, ${eyeShape} eyes, ${jawStructure}, biologically consistent facial symmetry, hyperrealistic skin texture.`;

  return {
    promptString,
    latentSeeds: {
      hairTexture,
      eyeShape,
      jawStructure
    }
  };
};