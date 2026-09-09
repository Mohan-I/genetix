// src/components/OffspringFace3D.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FACEMESH_TESSELATION } from '@mediapipe/face_mesh';
import { OrbitControls, useGLTF, Environment } from '@react-three/drei';

export interface LandmarkPoint { x: number; y: number; z: number; }

export interface OffspringInput {
  motherLandmarks: LandmarkPoint[];
  fatherLandmarks: LandmarkPoint[];
  blendedTexture: string;
  mode: 'face_only' | 'face_torso';
}

useGLTF.preload('/assets/source/human_head.glb');


// --- Triangulation ---
export let cachedTriangles: number[] | null = null;
export const getFaceTriangles = (): number[] => {
  if (cachedTriangles) return cachedTriangles;
  const adjacency = new Map<number, Set<number>>();
  const addEdge = (a: number, b: number) => {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    if (!adjacency.has(b)) adjacency.set(b, new Set());
    adjacency.get(a)!.add(b);
    adjacency.get(b)!.add(a);
  };
  for (const [a, b] of FACEMESH_TESSELATION as unknown as [number, number][]) addEdge(a, b);
  const seen = new Set<string>();
  const triangles: number[] = [];
  for (const [a, neighborsA] of adjacency) {
    for (const b of neighborsA) {
      if (b <= a) continue;
      const neighborsB = adjacency.get(b)!;
      for (const c of neighborsA) {
        if (c <= b) continue;
        if (neighborsB.has(c)) {
          const key = `${a}-${b}-${c}`;
          if (!seen.has(key)) { seen.add(key); triangles.push(a, b, c); }
        }
      }
    }
  }
  cachedTriangles = triangles;
  return triangles;
};

// --- Smoothing ---
const smoothPositions = (positions: Float32Array, triangleIndices: number[], iterations = 2, strength = 0.35) => {
  const n = positions.length / 3;
  const neighbors: Set<number>[] = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < triangleIndices.length; i += 3) {
    const [a, b, c] = [triangleIndices[i], triangleIndices[i + 1], triangleIndices[i + 2]];
    neighbors[a].add(b); neighbors[a].add(c);
    neighbors[b].add(a); neighbors[b].add(c);
    neighbors[c].add(a); neighbors[c].add(b);
  }
  let current = positions.slice();
  for (let iter = 0; iter < iterations; iter++) {
    const next = current.slice();
    for (let i = 0; i < n; i++) {
      const neigh = neighbors[i];
      if (neigh.size === 0) continue;
      let sx = 0, sy = 0, sz = 0;
      neigh.forEach((j) => { sx += current[j * 3]; sy += current[j * 3 + 1]; sz += current[j * 3 + 2]; });
      const avgX = sx / neigh.size, avgY = sy / neigh.size, avgZ = sz / neigh.size;
      next[i * 3] = current[i * 3] * (1 - strength) + avgX * strength;
      next[i * 3 + 1] = current[i * 3 + 1] * (1 - strength) + avgY * strength;
      next[i * 3 + 2] = current[i * 3 + 2] * (1 - strength) + avgZ * strength;
    }
    current = next;
  }
  return current;
};

// =====================================================================================
// ALIGNMENT CALIBRATION
// =====================================================================================
// REDUCED FACE SIZE: Decreased TARGET_EYE_DISTANCE from 0.58 to 0.48
// This makes the face approximately 17% smaller while maintaining proper alignment
// Inside buildBlendedFace
const FACE_CENTER = new THREE.Vector3(0, 1.15, 0.28); // Changed Y from 1.6 to 1.15
const TARGET_EYE_DISTANCE = 0.48; 
const Z_DEPTH_FACTOR = 1.2;

// ... rest of buildBlendedFace logic ...

const NOSE_TIP_IDX = 1;
const EYE_OUTER_A_IDX = 33;
const EYE_OUTER_B_IDX = 263;

// --- Build Face Geometry ---
const buildBlendedFace = ({ motherLandmarks, fatherLandmarks }: OffspringInput) => {
  const n = Math.min(motherLandmarks.length, fatherLandmarks.length, 468);
  const triangles = getFaceTriangles();
  const blended: LandmarkPoint[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const m = motherLandmarks[i], f = fatherLandmarks[i];
    blended[i] = { x: (m.x + f.x) / 2, y: (m.y + f.y) / 2, z: (m.z + f.z) / 2 };
  }

  const anchor = blended[NOSE_TIP_IDX] ?? { x: 0.5, y: 0.5, z: 0 };
  const eyeA = blended[EYE_OUTER_A_IDX];
  const eyeB = blended[EYE_OUTER_B_IDX];
  const eyeDist = eyeA && eyeB
    ? Math.hypot(eyeA.x - eyeB.x, eyeA.y - eyeB.y, eyeA.z - eyeB.z)
    : 0;
  const scale = TARGET_EYE_DISTANCE / (eyeDist > 1e-4 ? eyeDist : 0.25);

  const positions = new Float32Array(n * 3);
  const uvs = new Float32Array(n * 2);
  blended.forEach((p, i) => {
    positions[i * 3] = (p.x - anchor.x) * scale + FACE_CENTER.x;
    positions[i * 3 + 1] = -(p.y - anchor.y) * scale + FACE_CENTER.y;
    positions[i * 3 + 2] = -(p.z - anchor.z) * scale * Z_DEPTH_FACTOR + FACE_CENTER.z;
    uvs[i * 2] = p.x;
    uvs[i * 2 + 1] = 1.0 - p.y;
  });

  const smoothed = smoothPositions(positions, triangles);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(smoothed, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
};

// --- Baby Torso Component with Proper Alignment ---
const BabyTorso: React.FC<{ faceBox: THREE.Box3 }> = ({ faceBox }) => {
  const { scene } = useGLTF('/assets/source/human_head.glb');
  const cloned = useMemo(() => scene.clone(true), [scene]);

  // Apply better materials to torso
  useEffect(() => {
    cloned.traverse((child) => {
      if (child.isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const material = mesh.material as THREE.MeshStandardMaterial;
          material.color = new THREE.Color('#d4b8a0');
          material.roughness = 0.6;
          material.metalness = 0.05;
          material.transparent = true;
          material.opacity = 0.85;
          material.needsUpdate = true;
        }
      }
    });
  }, [cloned]);

  const headBox = useMemo(() => {
    cloned.updateMatrixWorld(true);
    return new THREE.Box3().setFromObject(cloned);
  }, [cloned]);

  const FACE_CENTER = new THREE.Vector3(0, 1.6, 0.28);
const TARGET_EYE_DISTANCE = 0.40; // Reduced further for better fit
const Z_DEPTH_FACTOR = 1.2;

  // Calculate proper alignment
  const headWidth = headBox.max.x - headBox.min.x;
  const headHeight = headBox.max.y - headBox.min.y;
  const headDepth = headBox.max.z - headBox.min.z;

  const faceWidth = faceBox.max.x - faceBox.min.x;
  const faceHeight = faceBox.max.y - faceBox.min.y;
  const faceCenterY = (faceBox.max.y + faceBox.min.y) / 2;
  const faceCenterZ = (faceBox.max.z + faceBox.min.z) / 2;

  // Scale torso to match face width
  const scaleFactor = headWidth > 0 ? (faceWidth / headWidth) * 1.15 : 1;

  // Position torso so it aligns with the face
  const torsoPosition = new THREE.Vector3(
    0,
    faceCenterY - (headBox.min.y * scaleFactor) - (faceHeight * 0.05),
    faceCenterZ - (headBox.min.z * scaleFactor) + (headDepth * 0.02 * scaleFactor)
  );

  return (
    <primitive
      object={cloned}
      scale={scaleFactor}
      position={torsoPosition}
    />
  );
};

// --- Main Component ---
const OffspringFaceMesh: React.FC<OffspringInput> = (props) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const geometry = useMemo(() => buildBlendedFace(props), [props]);

  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(props.blendedTexture, () => { tex.needsUpdate = true; });
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [props.blendedTexture]);

  const faceBox = useMemo(() => {
    geometry.computeBoundingBox();
    return geometry.boundingBox!.clone();
  }, [geometry]);

  useFrame(() => { });

  return (
    <group ref={groupRef}>          
    
      {/* Green Wireframe Overlay Mesh - optional */}
      <mesh scale={[0.8, 1.1, 1]} geometry={geometry} position={[0 ,0.5 ,0.62]}>
        <meshBasicMaterial 
          color="#00ffaa"
          wireframe={true}
          opacity={8}
          scale={[0.5,1,1]}
          side={THREE.DoubleSide}
          transparent={true} 
        />
      </mesh>

      {/* Glow overlay for more human-like appearance */}
      <mesh scale={[0.8, 1.1, 1]} geometry={geometry} position={[0 ,0.5 ,0.58]}>
        <meshBasicMaterial
          color="#0af189"
          transparent={true}
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {props.mode === 'face_torso' && (
        <BabyTorso faceBox={faceBox} />
      )}
    </group>
  );
};

export const OffspringFace3D: React.FC<OffspringInput> = (props) => (
  <div className="relative h-[600px] w-full border border-emerald-500/20 rounded-lg overflow-hidden bg-gradient-to-br from-[#0a0a0c] via-[#101014] to-emerald-950/30 shadow-2xl">
    {/* Subtle animated glow behind the model */}
    <div className="absolute inset-0 pointer-events-none opacity-50 bg-[radial-gradient(circle_at_center,_rgba(16,185,129,0.15),_transparent_60%)]" />
    
    <Canvas camera={{ position: [0, 1.2, 2.2], fov: 35 }} frameloop="always" gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 5]} intensity={1.4} color="#ffffff" castShadow />
      <directionalLight position={[-2, 1, 3]} intensity={0.6} color="#ffe4cc" />
      <pointLight position={[-3, 1, -2]} intensity={0.6} color="#ffd4a0" />
      <pointLight position={[3, 0.5, -1]} intensity={0.4} color="#7cc4ff" />
      <hemisphereLight args={['#ffffff', '#c9b29b', 0.5]} />

      {/* Soft Environment for reflections */}
      <Environment preset="city" /> 

      <OffspringFaceMesh {...props} />
      
      {/* Better controls with damping for smoother UX */}
      <OrbitControls 
        enableZoom 
        enableRotate 
        enablePan={false} 
        target={[0, 2.00, 0]} 
        minDistance={1.2} 
        maxDistance={3.5}
        maxPolarAngle={Math.PI / 1.75} // Prevents user from looking below the floor
        makeDefault
      />
    </Canvas>
  </div>
);