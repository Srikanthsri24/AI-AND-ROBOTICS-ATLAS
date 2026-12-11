import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Box3, Vector3, type Object3D, type PerspectiveCamera } from 'three';

export type R82View = 'overview' | 'station' | 'part';
function meshBounds(node: Object3D, includeHidden = false) {
  const box = new Box3();
  node.updateWorldMatrix(true, true);
  node.traverse(object => {
    const mesh = object as any;
    if (!mesh.isMesh || 'text' in mesh) return;
    for (let parent: Object3D | null = object; parent; parent = parent.parent) if (!includeHidden && !parent.visible) return;
    if (mesh.isInstancedMesh) mesh.computeBoundingBox(); else mesh.geometry.computeBoundingBox();
    const bounds = mesh.isInstancedMesh ? mesh.boundingBox : mesh.geometry.boundingBox;
    if (bounds) box.union(bounds.clone().applyMatrix4(mesh.matrixWorld));
  });
  return box;
}
export default function Recycling82Camera({ mode, selected, fitAll = false }: { mode: R82View; selected: string; fitAll?: boolean }) {
  const { camera, size, scene, controls } = useThree();
  const focus = mode === 'part' ? selected : '';
  useEffect(() => {
    const root = scene.getObjectByName('rv82-mechanical-kit');
    if (!root) return;
    const part = focus && (root.getObjectByName(focus + '-part') ?? root.getObjectByName(focus));
    let box = part ? meshBounds(part) : meshBounds(root, fitAll);
    const focused = !!part && !box.isEmpty();
    if (box.isEmpty()) box = meshBounds(root, fitAll);
    if (box.isEmpty()) return;
    const control = controls as unknown as { target?: Vector3; update?: () => void } | null;
    const target = focused ? box.getCenter(new Vector3()) : mode === 'station' ? new Vector3(10, 153, 0) : new Vector3(50, 90, 65);
    // Leave room for the camera toolbar and part label on a narrow screen.
    if (focused && size.width < size.height) target.y += Math.min(8, box.getSize(new Vector3()).y * .12);
    const direction = (focused ? camera.position.clone().sub(control?.target ?? target) : mode === 'station' ? new Vector3(45, 30, 180) : new Vector3(420, 260, 450)).normalize();
    if (direction.lengthSq() < .5) direction.set(1, .6, 1).normalize();
    const right = new Vector3(0, 1, 0).cross(direction).normalize(), up = direction.clone().cross(right).normalize();
    const tan = Math.tan((camera as PerspectiveCamera).fov * Math.PI / 360), aspect = size.width / size.height;
    let distance = focused ? 40 : 220;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const v = new Vector3(x, y, z).sub(target), depth = v.dot(direction);
      distance = Math.max(distance, depth + Math.abs(v.dot(right)) / (tan * aspect * .82), depth + Math.abs(v.dot(up)) / (tan * .70));
    }
    if (!focused && mode === 'station') distance = 220 * Math.max(1, .95 / aspect);
    camera.position.copy(target).addScaledVector(direction, distance);
    control?.target?.copy(target); camera.lookAt(target); control?.update?.(); camera.updateProjectionMatrix();
  }, [camera, scene, controls, size.width, size.height, mode, focus, fitAll]);
  return null;
}
