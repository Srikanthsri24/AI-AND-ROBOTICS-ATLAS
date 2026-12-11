import { useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, type Group } from 'three';

/** A DOM label owned by its own root, so route disposal never removes React's host container. */
export function Recycling82AnchoredLabel({ anchor, children }: { anchor: RefObject<Group | null>; children: ReactNode }) {
  const { gl } = useThree();
  const element = useRef<HTMLDivElement | null>(null), root = useRef<Root | null>(null);
  const point = useMemo(() => new Vector3(), []);
  useLayoutEffect(() => {
    const node = document.createElement('div');
    Object.assign(node.style, { position: 'absolute', top: '0', left: '0', pointerEvents: 'none', visibility: 'hidden' });
    node.dataset.recycling82WorldLabel = 'true';
    gl.domElement.parentElement?.append(node);
    const mounted = createRoot(node);
    element.current = node; root.current = mounted;
    return () => {
      node.remove();
      if (element.current === node) element.current = null;
      if (root.current === mounted) root.current = null;
      queueMicrotask(() => mounted.unmount());
    };
  }, [gl]);
  useLayoutEffect(() => { root.current?.render(children); }, [children]);
  useFrame(({ camera, size }) => {
    const node = element.current, target = anchor.current;
    if (!node || !target) return;
    let visible = true;
    for (let parent = target as Group | null; parent; parent = parent.parent as Group | null) if (!parent.visible) visible = false;
    target.getWorldPosition(point).project(camera);
    node.style.visibility = visible && point.z >= -1 && point.z <= 1 ? 'visible' : 'hidden';
    node.style.transform = `translate(${(point.x + 1) * size.width / 2}px,${(1 - point.y) * size.height / 2}px) translate(-50%,-50%)`;
  });
  return null;
}
export function Recycling82WorldLabel({ position, children }: { position: [number, number, number]; children: ReactNode }) {
  const anchor = useRef<Group>(null);
  return <group ref={anchor} position={position}><Recycling82AnchoredLabel anchor={anchor}>{children}</Recycling82AnchoredLabel></group>;
}
