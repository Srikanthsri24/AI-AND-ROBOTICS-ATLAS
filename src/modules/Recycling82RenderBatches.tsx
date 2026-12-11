import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Recycling82RenderBatches as Renderer } from './recycling82-render-batches';

/** Subscribe after the rig/controller so copies receive the final frame pose. */
export default function Recycling82RenderBatches() {
  const { scene } = useThree(), renderer = useRef<Renderer | null>(null);
  const release = () => {
    const owned = renderer.current;
    owned?.dispose(); renderer.current = null;
    if (import.meta.env.DEV && (window as any).__recycling82RenderBatches === owned) delete (window as any).__recycling82RenderBatches;
  };
  useEffect(() => release, [scene]);
  useFrame(() => {
    const root = scene.getObjectByName('rv82-mechanical-kit');
    if (!root) { release(); return; }
    if (!renderer.current || renderer.current.root !== root) {
      renderer.current?.dispose(); renderer.current = new Renderer(root, scene);
    }
    renderer.current.sync();
    if (import.meta.env.DEV) (window as any).__recycling82RenderBatches = renderer.current;
  });
  return null;
}
