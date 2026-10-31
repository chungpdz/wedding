import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

type Petal = { x: number; y: number; z: number; speed: number; phase: number; size: number };
const COUNT = 24;

function Petals() {
  const group = useRef<THREE.Group>(null);
  const petals = useMemo<Petal[]>(() => Array.from({ length: COUNT }, (_, i) => ({
    x: Math.sin(i * 12.9898) * 7,
    y: ((i * 7.31) % 12) - 6,
    z: Math.cos(i * 4.91) * 3,
    speed: .19 + (i % 5) * .038,
    phase: i * 1.37,
    size: .22 + (i % 4) * .055,
  })), []);
  const geometry = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(-.6, .65, -.46, 1.12, 0, 1.24);
    s.bezierCurveTo(.55, 1.12, .6, .62, 0, 0);
    return new THREE.ShapeGeometry(s, 10);
  }, []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: '#E7A7B2', opacity: .48, transparent: true, side: THREE.DoubleSide, depthWrite: false }), []);
  useFrame((state) => {
    const groupObj = group.current;
    if (!groupObj) return;
    const t = state.clock.elapsedTime;
    groupObj.children.forEach((obj, i) => {
      const p = petals[i];
      obj.position.set(p.x + Math.sin(t * .3 + p.phase) * .34, ((p.y - t * p.speed + 8) % 14) - 7, p.z);
      obj.rotation.set(Math.sin(t * .2 + p.phase) * .5, t * .21 + p.phase, Math.sin(t * .3 + p.phase) * .36);
      obj.scale.setScalar(p.size);
    });
  });
  return <group ref={group}>{petals.map((p, i) => <mesh key={i} geometry={geometry} material={material} position={[p.x, p.y, p.z]} />)}</group>;
}

export default function PetalScene() {
  return <div className="petals-canvas" aria-hidden="true"><Canvas orthographic camera={{ position: [0, 0, 10], zoom: 48, near: .1, far: 50 }}
    dpr={[1, 1.45]} fallback={null} gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}>
    <Float speed={0.45} rotationIntensity={0.03} floatIntensity={0.1}><Petals /></Float>
  </Canvas></div>;
}
