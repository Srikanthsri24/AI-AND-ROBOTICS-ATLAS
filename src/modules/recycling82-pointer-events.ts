import type { RootStore } from '@react-three/fiber';
import { trackerPointerEvents } from './tracker-pointer-events';
import { recycling82PointerPoint, type R82PointerPoint } from '../data/recycling82-pointer';
/** Shared by the complete recycling bench and its exact component inspectors. */
export function recycling82PointerEvents(store: RootStore) {
  const manager = trackerPointerEvents(store); let previous: R82PointerPoint | null = null;
  manager.compute = (event, state) => {
    const result = recycling82PointerPoint(event, previous); previous = result.remember;
    const bounds = state.gl.domElement.getBoundingClientRect(); if (!bounds.width || !bounds.height) return;
    state.pointer.set((result.point.x - bounds.left) / bounds.width * 2 - 1, 1 - (result.point.y - bounds.top) / bounds.height * 2);
    state.raycaster.setFromCamera(state.pointer, state.camera);
  };
  return manager;
}
