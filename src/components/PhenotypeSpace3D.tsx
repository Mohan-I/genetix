// src/components/PhenotypeSpace3D.tsx
import React, { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

interface PhenotypePoint {
  id: string;
  x: number; y: number; z: number;
  heightRisk: number;
  ocularRisk: number;
  metabolicRisk: number;
}

interface Props {
  points: PhenotypePoint[];
}

const PointCloud = ({ points }: Props) => {
  const [hovered, setHovered] = useState<PhenotypePoint | null>(null);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertices = new Float32Array(points.flatMap(p => [p.x, p.y, p.z]));
    geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    return geo;
  }, [points]);

  const handlePointerOver = (event: any, point: PhenotypePoint) => {
    event.stopPropagation();
    setHovered(point);
  };

  return (
    <group>
      <points geometry={geometry}>
        <pointsMaterial size={0.05} color="#10b981" />
      </points>
      
      {/* Render HTML tooltips for hovered points */}
      {hovered && (
        <Html position={[hovered.x, hovered.y, hovered.z]} center distanceFactor={10}>
          <div className="bg-[#0a0a0c] border border-emerald-500/30 text-emerald-400 p-2 rounded text-[8px] font-mono w-32">
            <div>Height Risk: {hovered.heightRisk.toFixed(1)}%</div>
            <div>Ocular Risk: {hovered.ocularRisk.toFixed(1)}%</div>
            <div>Metabolic Risk: {hovered.metabolicRisk.toFixed(1)}%</div>
          </div>
        </Html>
      )}
    </group>
  );
};

export const PhenotypeSpace3D: React.FC<Props> = ({ points }) => {
  return (
    <div className="h-[400px] w-full border border-white/10 rounded-lg overflow-hidden bg-[#0a0a0c]">
      <Canvas camera={{ position: [10, 5, 10], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <PointCloud points={points} />
        <OrbitControls enableDamping />
      </Canvas>
    </div>
  );
};