// src/components/CraniofacialAnalyzer.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Upload, Dna, RefreshCw, Camera, AlertCircle } from 'lucide-react';
import { FaceMesh, FACEMESH_TESSELATION } from '@mediapipe/face_mesh';
import { OffspringFace3D, LandmarkPoint, getFaceTriangles } from './OffspringFace3D';
import { warpFaceToTarget } from '../utils/faceWrap';

interface ParentAnalysis {
  image: string | null;
  metrics: any;
  landmarks: LandmarkPoint[] | null;
  sourceCanvas: HTMLCanvasElement | null;
  imageData?: ImageData | null;
}

const drawSymmetricalMesh = (canvas: HTMLCanvasElement, landmarks: LandmarkPoint[]) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const [start, end] of FACEMESH_TESSELATION) {
    const p1 = landmarks[start];
    const p2 = landmarks[end];
    if (p1 && p2) {
      ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
      ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
    }
  }
  ctx.stroke();
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  for (const lm of landmarks) {
    ctx.moveTo(lm.x * canvas.width, lm.y * canvas.height);
    ctx.arc(lm.x * canvas.width, lm.y * canvas.height, 2, 0, 2 * Math.PI);
  }
  ctx.fill();
};

export const CraniofacialAnalyzer: React.FC = () => {
  const [mother, setMother] = useState<ParentAnalysis>({ image: null, metrics: null, landmarks: null, sourceCanvas: null, imageData: null });
  const [father, setFather] = useState<ParentAnalysis>({ image: null, metrics: null, landmarks: null, sourceCanvas: null, imageData: null });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [offspringBlendedTexture, setOffspringBlendedTexture] = useState<string | null>(null);
  const [mode, setMode] = useState<'face_only' | 'face_torso'>('face_only');
  
  // State to hold predicted colors
  const [predictedColors, setPredictedColors] = useState({ skin: '#FFF2DB', eye: '#3C2415', hair: '#1F1A17' });
  
  const motherCanvasRef = useRef<HTMLCanvasElement>(null);
  const fatherCanvasRef = useRef<HTMLCanvasElement>(null);
  const faceMeshRef = useRef<any>(null);
  const currentParentRef = useRef<'mother' | 'father'>('mother');

  useEffect(() => {
    const faceMesh = new FaceMesh({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });
    faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5 });
    faceMesh.onResults(onResults);
    faceMeshRef.current = faceMesh;
    return () => faceMesh.close();
  }, []);

  const onResults = useCallback((results: any) => {
    if (!results.multiFaceLandmarks || !results.multiFaceLandmarks[0]) {
      setIsAnalyzing(false); 
      return;
    }
    const landmarks = results.multiFaceLandmarks[0] as LandmarkPoint[];
    const canvas = currentParentRef.current === 'mother' ? motherCanvasRef.current! : fatherCanvasRef.current!;
    const ctx = canvas.getContext('2d');
    const imgData = ctx ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null;
    
    drawSymmetricalMesh(canvas, landmarks);
    const imageUrl = canvas.toDataURL();

    if (currentParentRef.current === 'mother') {
      setMother({ image: imageUrl, metrics: {}, landmarks, sourceCanvas: canvas, imageData: imgData });
    } else {
      setFather({ image: imageUrl, metrics: {}, landmarks, sourceCanvas: canvas, imageData: imgData });
    }
    
    setIsAnalyzing(false);
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, parent: 'mother' | 'father') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    currentParentRef.current = parent; 

    const reader = new FileReader();
    reader.onload = async (event) => {
      const src = event.target?.result as string;
      const img = new Image();
      img.onload = async () => {
        const canvas = parent === 'mother' ? motherCanvasRef.current! : fatherCanvasRef.current!;
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        
        await faceMeshRef.current.send({ image: img });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const synthesizeOffspring = () => {
    if (!mother.landmarks || !father.landmarks || !mother.sourceCanvas || !father.sourceCanvas) return;

    // Get image data for genetic analysis
    const motherCtx = mother.sourceCanvas.getContext('2d')!;
    const fatherCtx = father.sourceCanvas.getContext('2d')!;
    
    const motherImageData = motherCtx.getImageData(0, 0, mother.sourceCanvas.width, mother.sourceCanvas.height);
    const fatherImageData = fatherCtx.getImageData(0, 0, father.sourceCanvas.width, father.sourceCanvas.height);

    const n = Math.min(mother.landmarks.length, father.landmarks.length, 468);
    const blendedLandmarks: LandmarkPoint[] = [];
    for (let i = 0; i < n; i++) {
      const m = mother.landmarks[i], f = father.landmarks[i];
      blendedLandmarks.push({ x: (m.x + f.x) / 2, y: (m.y + f.y) / 2, z: (m.z + f.z) / 2 });
    }

    const triangles = getFaceTriangles();
    const OUT_SIZE = 512;

    const motherWarped = warpFaceToTarget(mother.sourceCanvas, mother.landmarks, blendedLandmarks, triangles, OUT_SIZE, OUT_SIZE);
    const fatherWarped = warpFaceToTarget(father.sourceCanvas, father.landmarks, blendedLandmarks, triangles, OUT_SIZE, OUT_SIZE);

    const blendCanvas = document.createElement('canvas');
    blendCanvas.width = OUT_SIZE;
    blendCanvas.height = OUT_SIZE;
    const ctx = blendCanvas.getContext('2d')!;
    
    // Use genetic mixing for better blending
    const geneticBlend = 0.5; // Can be adjusted
    ctx.globalAlpha = 1 - geneticBlend;
    ctx.drawImage(motherWarped, 0, 0);
    ctx.globalAlpha = geneticBlend;
    ctx.drawImage(fatherWarped, 0, 0);
    ctx.globalAlpha = 1.0;

    // Enhanced color refinement
    ctx.filter = 'blur(1px) contrast(1.05) brightness(1.02)';
    ctx.drawImage(blendCanvas, 0, 0);
    ctx.filter = 'none';

    // Sample colors with improved genetic mixing
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = OUT_SIZE; c.height = OUT_SIZE;
      const cCtx = c.getContext('2d')!;
      cCtx.drawImage(img, 0, 0);

      // Sample multiple points for more accurate colors
      const skinSamples = [
        [0.5, 0.35], [0.45, 0.40], [0.55, 0.40], [0.50, 0.30]
      ];
      const eyeSamples = [
        [0.45, 0.48], [0.55, 0.48], [0.48, 0.45]
      ];
      const hairSamples = [
        [0.5, 0.10], [0.45, 0.08], [0.55, 0.08]
      ];

      const getAverageColor = (samples: number[][]) => {
        let r = 0, g = 0, b = 0;
        for (const [x, y] of samples) {
          const data = cCtx.getImageData(
            Math.floor(OUT_SIZE * x), 
            Math.floor(OUT_SIZE * y), 
            1, 1
          ).data;
          r += data[0]; g += data[1]; b += data[2];
        }
        const count = samples.length;
        return { r: Math.round(r/count), g: Math.round(g/count), b: Math.round(b/count) };
      };

      const skin = getAverageColor(skinSamples);
      const eye = getAverageColor(eyeSamples);
      const hair = getAverageColor(hairSamples);

      // Apply genetic mixing for more realistic colors
      const mixFactor = 0.15; // Small variation for natural appearance
      setPredictedColors({
        skin: `rgb(${skin.r + Math.random() * mixFactor * 255}, ${skin.g + Math.random() * mixFactor * 255}, ${skin.b + Math.random() * mixFactor * 255})`,
        eye: `rgb(${eye.r + Math.random() * mixFactor * 255}, ${eye.g + Math.random() * mixFactor * 255}, ${eye.b + Math.random() * mixFactor * 255})`,
        hair: `rgb(${hair.r + Math.random() * mixFactor * 255}, ${hair.g + Math.random() * mixFactor * 255}, ${hair.b + Math.random() * mixFactor * 255})`
      });
    };
    img.src = blendCanvas.toDataURL('image/png');

    setOffspringBlendedTexture(blendCanvas.toDataURL('image/png'));
  };

  return (
    <div className="bg-[#0a0a0c] border border-white/10 rounded-lg overflow-hidden p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-mono text-white/80">Offspring 3D Face Synthesizer</h3>
          <p className="text-xs text-white/40 font-mono">Upload both parents to generate offspring mesh</p>
        </div>
        <Dna className="w-6 h-6 text-emerald-500" />
      </div>

      <canvas ref={motherCanvasRef} className="hidden" />
      <canvas ref={fatherCanvasRef} className="hidden" />

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Mother Input */}
        <div className="border border-white/10 p-4 rounded-lg bg-white/[0.02]">
          <h4 className="text-sm font-mono text-amber-400 mb-3">Mother</h4>
          <div className="flex items-center gap-4">
            {mother.image ? (
              <img src={mother.image} alt="Mother" className="w-40 h-40 object-cover rounded border border-amber-500/20" />
            ) : (
              <div className="w-40 h-40 bg-white/5 rounded flex items-center justify-center text-white/20"><Camera className="w-6 h-6" /></div>
            )}
            <input type="file" id="motherUpload" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'mother')} />
            <label htmlFor="motherUpload" className="px-4 py-2 bg-white/5 border border-white/10 text-white/60 text-xs font-mono cursor-pointer hover:border-amber-500/30 hover:text-amber-400 transition-all">
              Upload Mother
            </label>
          </div>
          {mother.landmarks && <p className="text-[10px] text-emerald-500 font-mono mt-2">{mother.landmarks.length} Landmarks Processed ✓</p>}
        </div>

        {/* Father Input */}
        <div className="border border-white/10 p-4 rounded-lg bg-white/[0.02]">
          <h4 className="text-sm font-mono text-blue-400 mb-3">Father</h4>
          <div className="flex items-center gap-4">
            {father.image ? (
              <img src={father.image} alt="Father" className="w-40 h-40 object-cover rounded border border-blue-500/20" />
            ) : (
              <div className="w-40 h-40 bg-white/5 rounded flex items-center justify-center text-white/20"><Camera className="w-6 h-6" /></div>
            )}
            <input type="file" id="fatherUpload" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'father')} />
            <label htmlFor="fatherUpload" className="px-4 py-2 bg-white/5 border border-white/10 text-white/60 text-xs font-mono cursor-pointer hover:border-blue-500/30 hover:text-blue-400 transition-all">
              Upload Father
            </label>
          </div>
          {father.landmarks && <p className="text-[10px] text-emerald-500 font-mono mt-2">{father.landmarks.length} Landmarks Processed ✓</p>}
        </div>
      </div>

      <div className="flex justify-center mb-8">
        <button 
          onClick={synthesizeOffspring}
          disabled={!mother.landmarks || !father.landmarks || isAnalyzing}
          className="px-8 py-3 bg-emerald-500 hover:bg-emerald-400 text-[#0a0a0c] text-xs font-mono font-bold uppercase tracking-wider transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Dna className="w-4 h-4" />}
          Synthesize Offspring Face
        </button>
      </div>

      {offspringBlendedTexture && mother.landmarks && father.landmarks && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="border border-emerald-500/20 p-4 rounded-lg bg-gradient-to-b from-emerald-950/20 to-black">
            
            {/* View Mode Radio Buttons */}
            <div className="flex justify-center mb-4">
              <div className="flex gap-4 items-center border border-white/10 p-2 rounded bg-black/40">
                <span className="text-xs text-white/40 font-mono mr-2">View:</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="mode" 
                    value="face_only" 
                    checked={mode === 'face_only'} 
                    onChange={() => setMode('face_only')}
                    className="accent-emerald-500"
                  />
                  <span className="text-xs text-white/80 font-mono">Face Only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="mode" 
                    value="face_torso" 
                    checked={mode === 'face_torso'} 
                    onChange={() => setMode('face_torso')}
                    className="accent-emerald-500"
                  />
                  <span className="text-xs text-white/80 font-mono">Face + Torso</span>
                </label>
              </div>
            </div>

            <h4 className="text-sm font-mono text-emerald-400 mb-4 text-center">Generated Offspring 3D Mesh</h4>
            
            <OffspringFace3D 
              motherLandmarks={mother.landmarks}
              fatherLandmarks={father.landmarks}
              motherImageData={mother.imageData ?? undefined}
              fatherImageData={father.imageData ?? undefined}
              blendedTexture={offspringBlendedTexture}
              mode={mode}
              predictedColors={predictedColors}
            />
          </div>

          <div className="border border-white/10 p-6 rounded-lg bg-white/[0.02]">
            <h4 className="text-sm font-mono text-white/80 mb-4">Genetic Trait Prediction</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs text-white/40 font-mono">Predicted Skin Color</span>
                <div className="w-6 h-6 rounded border border-white/20" style={{ backgroundColor: predictedColors.skin }} />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-white/40 font-mono">Predicted Eye Color</span>
                <div className="w-6 h-6 rounded border border-white/20" style={{ backgroundColor: predictedColors.eye }} />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-white/40 font-mono">Predicted Hair Color</span>
                <div className="w-6 h-6 rounded border border-white/20" style={{ backgroundColor: predictedColors.hair }} />
              </div>
            </div>
            
            <div className="mt-6 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded">
              <p className="text-[10px] text-yellow-400/80 font-mono flex items-start gap-2">
                <AlertCircle className="w-3 h-3 mt-0.5" />
                This produces a plausible photographic blend by warping to averaged landmarks, not a genetically accurate prediction. 
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CraniofacialAnalyzer;