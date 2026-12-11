import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Box3, Vector3, type Object3D, type PerspectiveCamera } from 'three';

export type R82View = 'overview' | 'station' | 'part';
function meshPoints(node: Object3D, includeHidden = false) {
  const points: Vector3[] = [];
  node.updateWorldMatrix(true, true);
  node.traverse(object => {
    const mesh = object as any;
    if (!mesh.isMesh || 'text' in mesh || mesh.userData.inspectionOverlay) return;
    for (let parent: Object3D | null = object; parent; parent = parent.parent) if (!includeHidden && !parent.visible) return;
    if (mesh.isInstancedMesh) mesh.computeBoundingBox(); else mesh.geometry.computeBoundingBox();
    const bounds = mesh.isInstancedMesh ? mesh.boundingBox : mesh.geometry.boundingBox;
    if (bounds) for (const x of [bounds.min.x, bounds.max.x]) for (const y of [bounds.min.y, bounds.max.y]) for (const z of [bounds.min.z, bounds.max.z]) points.push(new Vector3(x, y, z).applyMatrix4(mesh.matrixWorld));
  });
  return points;
}
export default function Recycling82Camera({ mode, selected, fitAll = false }: { mode: R82View; selected: string; fitAll?: boolean }) {
  const { camera, size, scene, controls } = useThree();
  const focus = mode === 'part' ? selected : '';
  useEffect(() => {
    const root = scene.getObjectByName('rv82-mechanical-kit');
    if (!root) return;
    const part = focus && (root.getObjectByName(focus + '-part') ?? root.getObjectByName(focus));
    let points = part ? meshPoints(part) : meshPoints(root, fitAll);
    const focused = !!part && points.length > 0;
    if (!points.length) points = meshPoints(root, fitAll);
    if (!points.length) return;
    const box = new Box3().setFromPoints(points);
    const control = controls as unknown as { target?: Vector3; update?: () => void } | null;
    const target = mode === 'station' && !focused ? new Vector3(10, 153, 0) : box.getCenter(new Vector3());
    // Leave room for the camera toolbar and part label on a narrow screen.
    if (focused && size.width < size.height) target.y += Math.min(8, box.getSize(new Vector3()).y * .12);
    const direction = (focused ? camera.position.clone().sub(control?.target ?? target) : mode === 'station' ? new Vector3(45, 30, 180) : new Vector3(.9, .65, 1.3)).normalize();
    if (direction.lengthSq() < .5) direction.set(1, .6, 1).normalize();
    const right = new Vector3(0, 1, 0).cross(direction).normalize(), up = direction.clone().cross(right).normalize();
    const tan = Math.tan((camera as PerspectiveCamera).fov * Math.PI / 360), aspect = size.width / size.height;
    let distance = focused ? 2 : 220;
    for (const point of points) {
      const v = point.clone().sub(target), depth = v.dot(direction);
      distance = Math.max(distance, depth + Math.abs(v.dot(right)) / (tan * aspect * .86), depth + Math.abs(v.dot(up)) / (tan * .78));
    }
    if (!focused && mode === 'station') distance = 220 * Math.max(1, .95 / aspect);
    (camera as PerspectiveCamera).near = Math.max(.02, Math.min(1, distance / 50));
    camera.position.copy(target).addScaledVector(direction, distance);
    control?.target?.copy(target); camera.lookAt(target); control?.update?.(); camera.updateProjectionMatrix();
  }, [camera, scene, controls, size.width, size.height, mode, focus, fitAll]);
  return null;
}
