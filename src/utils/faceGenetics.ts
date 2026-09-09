// src/utils/faceGenetics.ts
import { LandmarkPoint } from '../components/OffspringFace3D';

interface GeneticTraits {
  skinColor: { r: number; g: number; b: number };
  eyeColor: { r: number; g: number; b: number };
  hairColor: { r: number; g: number; b: number };
  dominance: Map<number, 'dominant' | 'recessive'>;
}

interface ParentGeneticProfile {
  landmarks: LandmarkPoint[];
  traits: GeneticTraits;
  ancestry: 'african' | 'european' | 'asian' | 'mixed';
  gender: 'male' | 'female';
}

// Mendelian inheritance simulation with polygenic traits
export class FaceGeneticsEngine {
  private static readonly DOMINANT_FEATURES = new Set([
    10,  // Jawline width
    20,  // Nose bridge
    30,  // Eye spacing
    40,  // Lip fullness
    50,  // Chin prominence
    60,  // Cheekbone height
    70,  // Forehead slope
    80,  // Brow ridge
    90,  // Nose tip
    100, // Lip shape
  ]);

  private static readonly RECESSIVE_FEATURES = new Set([
    15,  // Jawline definition
    25,  // Nose width
    35,  // Eye size
    45,  // Lip width
    55,  // Chin shape
    65,  // Cheekbone width
    75,  // Forehead width
    85,  // Brow thickness
    95,  // Nostril shape
    105, // Mouth corner
  ]);

  static analyzeParentGenetics(
    landmarks: LandmarkPoint[],
    imageData: ImageData
  ): ParentGeneticProfile {
    return {
      landmarks,
      traits: this.extractTraits(landmarks, imageData),
      ancestry: this.predictAncestry(landmarks),
      gender: this.predictGender(landmarks),
    };
  }

  private static extractTraits(landmarks: LandmarkPoint[], imageData: ImageData): GeneticTraits {
    const dominance = new Map<number, 'dominant' | 'recessive'>();
    
    // Analyze feature prominence for dominance prediction
    for (const idx of this.DOMINANT_FEATURES) {
      if (idx < landmarks.length) {
        // Features with higher z-value (more prominent) are considered dominant
        const prominence = landmarks[idx].z;
        dominance.set(idx, prominence > 0.02 ? 'dominant' : 'recessive');
      }
    }

    // Extract colors from strategic facial regions
    const skinColor = this.sampleRegionColor(imageData, 0.4, 0.3, 0.1, 0.1);
    const eyeColor = this.sampleRegionColor(imageData, 0.45, 0.48, 0.05, 0.04);
    const hairColor = this.sampleRegionColor(imageData, 0.5, 0.08, 0.15, 0.05);

    return {
      skinColor,
      eyeColor,
      hairColor,
      dominance,
    };
  }

  private static sampleRegionColor(
    imageData: ImageData,
    cx: number,
    cy: number,
    w: number,
    h: number
  ): { r: number; g: number; b: number } {
    const width = imageData.width;
    const height = imageData.height;
    const startX = Math.floor(cx * width);
    const startY = Math.floor(cy * height);
    const endX = Math.floor((cx + w) * width);
    const endY = Math.floor((cy + h) * height);
    
    let r = 0, g = 0, b = 0, count = 0;
    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const idx = (y * width + x) * 4;
        r += imageData.data[idx];
        g += imageData.data[idx + 1];
        b += imageData.data[idx + 2];
        count++;
      }
    }
    
    return {
      r: Math.round(r / count),
      g: Math.round(g / count),
      b: Math.round(b / count),
    };
  }

  private static predictAncestry(landmarks: LandmarkPoint[]): 'african' | 'european' | 'asian' | 'mixed' {
    // Simplified ancestry prediction based on facial proportions
    const eyeWidth = this.distance(landmarks[33], landmarks[263]);
    const noseWidth = this.distance(landmarks[1], landmarks[291]);
    const faceHeight = this.distance(landmarks[10], landmarks[152]);
    const faceWidth = this.distance(landmarks[234], landmarks[454]);
    
    const ratio = (noseWidth / faceWidth) / (eyeWidth / faceWidth);
    
    if (ratio > 0.45) return 'african';
    if (ratio > 0.35) return 'asian';
    if (ratio > 0.25) return 'european';
    return 'mixed';
  }

  private static predictGender(landmarks: LandmarkPoint[]): 'male' | 'female' {
    // Simplified gender prediction based on facial features
    const jawWidth = this.distance(landmarks[10], landmarks[152]);
    const browHeight = this.distance(landmarks[10], landmarks[70]);
    const faceHeight = this.distance(landmarks[10], landmarks[152]);
    
    const jawToFaceRatio = jawWidth / faceHeight;
    const browToFaceRatio = browHeight / faceHeight;
    
    // Males typically have wider jaws and more prominent brows
    if (jawToFaceRatio > 0.75 && browToFaceRatio > 0.12) return 'male';
    return 'female';
  }

  private static distance(p1: LandmarkPoint, p2: LandmarkPoint): number {
    return Math.sqrt(
      Math.pow(p1.x - p2.x, 2) + 
      Math.pow(p1.y - p2.y, 2) + 
      Math.pow(p1.z - p2.z, 2)
    );
  }

  static predictOffspring(
    mother: ParentGeneticProfile,
    father: ParentGeneticProfile,
    blendFactor: number = 0.5
  ): {
    landmarks: LandmarkPoint[];
    traits: GeneticTraits;
    confidence: number;
  } {
    const n = Math.min(mother.landmarks.length, father.landmarks.length, 468);
    const offspringLandmarks: LandmarkPoint[] = [];
    const dominanceMap = new Map<number, 'dominant' | 'recessive'>();
    let confidence = 0;

    // Mendelian inheritance with dominance
    for (let i = 0; i < n; i++) {
      const m = mother.landmarks[i];
      const f = father.landmarks[i];
      
      // Determine inheritance pattern
      const motherDominant = mother.traits.dominance.get(i) || 'recessive';
      const fatherDominant = father.traits.dominance.get(i) || 'recessive';
      
      // If both parents have the same trait, it's expressed
      // If one is dominant, dominant trait is expressed
      // If both recessive, recessive trait is expressed
      const isDominant = (motherDominant === 'dominant' || fatherDominant === 'dominant');
      const dominanceFactor = isDominant ? 
        (motherDominant === 'dominant' ? 0.6 : 0.4) : 0.3;
      
      // Feature-specific blending with inheritance rules
      let blendRatio = blendFactor;
      
      // Apply Mendelian inheritance patterns
      if (this.DOMINANT_FEATURES.has(i)) {
        blendRatio = isDominant ? 
          (motherDominant === 'dominant' ? 0.65 : 0.35) : 0.3;
        dominanceMap.set(i, isDominant ? 'dominant' : 'recessive');
      } else if (this.RECESSIVE_FEATURES.has(i)) {
        blendRatio = isDominant ? 0.5 : 0.7;
        dominanceMap.set(i, isDominant ? 'recessive' : 'recessive');
      } else {
        // Polygenic traits - more complex inheritance
        const momWeight = Math.random() * 0.4 + 0.3;
        const dadWeight = 1 - momWeight;
        blendRatio = momWeight * blendFactor + dadWeight * (1 - blendFactor);
      }

      // Add slight random variation (phenotypic expression)
      const variation = (Math.random() - 0.5) * 0.02 * (1 - blendRatio);
      
      // Add maternal/paternal contribution with dominance
      offspringLandmarks.push({
        x: m.x * (1 - blendRatio) + f.x * blendRatio + variation * 0.1,
        y: m.y * (1 - blendRatio) + f.y * blendRatio + variation * 0.1,
        z: m.z * (1 - blendRatio) + f.z * blendRatio + variation * 0.2,
      });
    }

    // Predict offspring traits with genetic mixing
    const offspringTraits: GeneticTraits = {
      skinColor: this.mixColors(
        mother.traits.skinColor,
        father.traits.skinColor,
        blendFactor
      ),
      eyeColor: this.mixColors(
        mother.traits.eyeColor,
        father.traits.eyeColor,
        blendFactor * 0.7 + 0.15
      ),
      hairColor: this.mixColors(
        mother.traits.hairColor,
        father.traits.hairColor,
        blendFactor * 0.6 + 0.2
      ),
      dominance: dominanceMap,
    };

    // Calculate confidence score based on genetic compatibility
    confidence = this.calculateGeneticCompatibility(mother, father);

    return {
      landmarks: offspringLandmarks,
      traits: offspringTraits,
      confidence,
    };
  }

  private static mixColors(
    color1: { r: number; g: number; b: number },
    color2: { r: number; g: number; b: number },
    blend: number
  ): { r: number; g: number; b: number } {
    // Enhanced color mixing with dominant/recessive patterns
    const r = this.mixColorComponent(color1.r, color2.r, blend);
    const g = this.mixColorComponent(color1.g, color2.g, blend);
    const b = this.mixColorComponent(color1.b, color2.b, blend);
    return { r, g, b };
  }

  private static mixColorComponent(c1: number, c2: number, blend: number): number {
    // Add some non-linear mixing for more realistic color inheritance
    const dominance = blend > 0.5 ? c1 : c2;
    const recessive = blend > 0.5 ? c2 : c1;
    const dominanceFactor = Math.abs(blend - 0.5) * 2;
    
    // Dominant genes have stronger influence
    return Math.round(
      dominance * (0.6 + 0.2 * dominanceFactor) + 
      recessive * (0.4 - 0.2 * dominanceFactor)
    );
  }

  private static calculateGeneticCompatibility(
    mother: ParentGeneticProfile,
    father: ParentGeneticProfile
  ): number {
    // Calculate genetic compatibility based on feature similarity
    let compatibility = 0;
    const n = Math.min(mother.landmarks.length, father.landmarks.length, 468);
    
    for (let i = 0; i < n; i++) {
      const m = mother.landmarks[i];
      const f = father.landmarks[i];
      const distance = this.distance(m, f);
      compatibility += 1 / (1 + distance * 10);
    }
    
    return compatibility / n;
  }

  static applyPostnatalGrowth(
    landmarks: LandmarkPoint[],
    age: 'infant' | 'child' | 'adolescent' | 'adult'
  ): LandmarkPoint[] {
    // Simulate facial growth patterns
    const growthFactors = {
      infant: { scale: 0.7, babyFat: 1.3 },
      child: { scale: 0.85, babyFat: 1.1 },
      adolescent: { scale: 0.95, babyFat: 0.9 },
      adult: { scale: 1.0, babyFat: 0.8 },
    };

    const factor = growthFactors[age];
    return landmarks.map((p, i) => {
      // Different growth rates for different facial regions
      const regionGrowth = this.getRegionGrowth(i, age);
      return {
        x: p.x * factor.scale * (1 + regionGrowth.x),
        y: p.y * factor.scale * (1 + regionGrowth.y),
        z: p.z * factor.scale * (1 + regionGrowth.z),
      };
    });
  }

  private static getRegionGrowth(
    index: number,
    age: 'infant' | 'child' | 'adolescent' | 'adult'
  ): { x: number; y: number; z: number } {
    // Different growth rates for facial regions
    const region = this.getFacialRegion(index);
    const growthRates = {
      infant: { forehead: 0.8, cheeks: 1.2, jaw: 0.6, nose: 0.5 },
      child: { forehead: 0.9, cheeks: 1.1, jaw: 0.8, nose: 0.7 },
      adolescent: { forehead: 1.0, cheeks: 1.0, jaw: 1.2, nose: 1.3 },
      adult: { forehead: 1.0, cheeks: 1.0, jaw: 1.0, nose: 1.0 },
    };

    const rate = growthRates[age][region];
    return {
      x: (rate - 1) * 0.5,
      y: (rate - 1) * 0.5,
      z: (rate - 1) * 0.3,
    };
  }

  private static getFacialRegion(index: number): 'forehead' | 'cheeks' | 'jaw' | 'nose' {
    if (index < 70) return 'forehead';
    if (index < 150) return 'cheeks';
    if (index < 250) return 'nose';
    return 'jaw';
  }
}