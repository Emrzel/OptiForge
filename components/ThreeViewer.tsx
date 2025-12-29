
import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stage, PerspectiveCamera, Grid, Environment } from '@react-three/drei';
import * as THREE from 'three';

// Fix: Use aliased intrinsic elements to satisfy TypeScript's JSX check
// in environments where @react-three/fiber's global types are not automatically loaded.
const Group = 'group' as any;
const Mesh = 'mesh' as any;
const MeshPhysicalMaterial = 'meshPhysicalMaterial' as any;

const GenerativeForm = ({ status, isValidating, compareMode }: { status: string, isValidating: boolean, compareMode: boolean }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const originalRef = useRef<THREE.Mesh>(null);
  
  const geometry = useMemo(() => {
    const geo = new THREE.TorusKnotGeometry(10, 3, 128, 16);
    const position = geo.attributes.position;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const z = position.getZ(i);
      const noise = Math.sin(x * 0.5) * Math.cos(y * 0.5);
      position.setZ(i, z + noise * (status === 'processing' ? 2 : 0.5));
    }
    return geo;
  }, [status]);

  const originalGeometry = useMemo(() => new THREE.BoxGeometry(18, 12, 12), []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
      if (status === 'processing') {
        meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 5) * 0.05);
      }
    }
    if (originalRef.current) {
      originalRef.current.rotation.y += 0.005;
    }
  });

  return (
    <Group>
      {/* OptiForge Design */}
      <Mesh 
        ref={meshRef} 
        geometry={geometry} 
        position={[compareMode ? 15 : 0, 0, 0]}
      >
        <MeshPhysicalMaterial 
          color={isValidating ? '#ff4d4d' : (status === 'processing' ? '#3b82f6' : '#52525b')}
          metalness={0.9}
          roughness={0.1}
          wireframe={status === 'processing' || isValidating}
          emissive={isValidating ? '#ff0000' : (status === 'processing' ? '#1d4ed8' : '#000000')}
          emissiveIntensity={isValidating ? 1.5 : (status === 'processing' ? 0.5 : 0)}
        />
      </Mesh>

      {/* Geleneksel Tasarım (Comparison) */}
      {compareMode && (
        <Mesh ref={originalRef} geometry={originalGeometry} position={[-15, 0, 0]}>
          <MeshPhysicalMaterial color="#27272a" metalness={0.5} roughness={0.8} transparent opacity={0.6} />
        </Mesh>
      )}
    </Group>
  );
};

interface ThreeViewerProps {
  status: 'idle' | 'processing' | 'completed' | 'error';
  isValidating: boolean;
  compareMode: boolean;
}

const ThreeViewer: React.FC<ThreeViewerProps> = ({ status, isValidating, compareMode }) => {
  return (
    <div className="w-full h-full relative bg-[#0d0d0e] rounded-xl overflow-hidden border border-zinc-800 shadow-inner shadow-black">
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <div className="flex gap-2">
          <div className={`bg-black/50 backdrop-blur px-3 py-1.5 rounded-full border border-white/10 text-[10px] font-mono flex items-center gap-2`}>
            <div className={`w-2 h-2 rounded-full ${status === 'processing' ? 'bg-blue-500 animate-pulse' : 'bg-green-500'}`}></div>
            {status.toUpperCase()}
          </div>
          {isValidating && (
            <div className="bg-red-500/20 backdrop-blur px-3 py-1.5 rounded-full border border-red-500/50 text-[10px] font-mono text-red-400 flex items-center gap-2">
              STRESS ANALİZİ AKTİF
            </div>
          )}
        </div>
      </div>

      <Canvas shadows gl={{ antialias: true }}>
        <PerspectiveCamera makeDefault position={[0, 0, compareMode ? 60 : 40]} fov={50} />
        <Stage intensity={0.5} environment="city" adjustCamera={false}>
          <GenerativeForm status={status} isValidating={isValidating} compareMode={compareMode} />
        </Stage>
        <Grid 
          infiniteGrid 
          fadeDistance={100} 
          fadeStrength={5} 
          sectionColor="#27272a" 
          cellColor="#18181b" 
        />
        <OrbitControls makeDefault autoRotate={status === 'completed' && !isValidating} autoRotateSpeed={0.5} />
        <Environment preset="city" />
      </Canvas>

      <div className="absolute bottom-4 right-4 z-10 text-[10px] font-mono text-zinc-500">
        GEOMETRY ENGINE v4.2
      </div>
    </div>
  );
};

export default ThreeViewer;
