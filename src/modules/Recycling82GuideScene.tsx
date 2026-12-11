import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Box3, Object3D, PMREMGenerator, Quaternion, Vector3, type DirectionalLight, type Group, type Mesh, type OrthographicCamera, type PerspectiveCamera } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import Hardware from './Recycling82MechanicalHardware';
import { recycling82CoreFitInitial } from '../data/recycling82-core-harness';
import { recycling82GuideKeep, type R82GuideMode } from '../data/recycling82-guide-kit';
import { recycling82PartsRegistry } from './recycling82-parts-registry';

const noop = () => {};
/** Unowned factory silkscreen/mount lands inherit their complete board or unit. */
export function recycling82GuideOwner(object: Object3D) {
  for (let n: Object3D | null = object; n; n = n.parent) if (n.userData.partId) return String(n.userData.partId);
  for (let n: Object3D | null = object; n; n = n.parent) {
    if (n.name === 'rv82-color-factory-board') return 'rv82-color-pcb';
    if (n.name === 'rv82-uno-module') return 'rv82-uno-pcb';
    if (n.name === 'rv82-mini-module') return 'rv82-bb-shell';
    if (/^rv82-motor-(5V|GND)-module$/.test(n.name)) return n.name.replace(/-module$/, '-body');
    if (/^rv82-(intake|exit-[012])-(emitter|receiver)-frame$/.test(n.name)) return n.name.replace(/-frame$/, '-case');
  }
  return '';
}
const meshBounds = (root: Object3D, focus?: string | null) => {
  const box = new Box3(); root.updateWorldMatrix(true, true);
  root.traverse(object => {
    const mesh = object as Mesh; if (!mesh.isMesh || 'text' in mesh || (focus && recycling82GuideOwner(mesh) !== focus)) return;
    for (let n: Object3D | null = mesh; n; n = n.parent) if (!n.visible) return;
    if ((mesh as any).isInstancedMesh) { box.union(new Box3().setFromObject(mesh, true)); return; }
    mesh.geometry.computeBoundingBox(); if (mesh.geometry.boundingBox) box.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
  }); return box;
};
export type R82GuideApi = { root: Group; camera: PerspectiveCamera; visibleIDs: string[]; unlabelled: string[]; mode: R82GuideMode };
export default function Recycling82GuideScene({ mode, selected = '', choose = noop, revision = 0, focusPart, onReady }: {
  mode: R82GuideMode; selected?: string; choose?: (id: string, event?: ThreeEvent<MouseEvent>) => void;
  revision?: number; focusPart?: string | null; onReady?: (api: R82GuideApi) => void;
}) {
  const { scene, gl, camera: rawCamera, size, controls } = useThree(), camera = rawCamera as PerspectiveCamera;
  const root = useRef<Group>(null), floor = useRef<Mesh>(null), light = useRef<DirectionalLight>(null), target = useMemo(() => new Object3D(), []);
  const motions = useMemo(recycling82CoreFitInitial, []), usb = useRef({ unoWithdrawal: 16, hostWithdrawal: 16 });
  const rest = useRef(new Map<Object3D, { position: Vector3; quaternion: Quaternion; scale: Vector3 }>()), baseVisible = useRef(new WeakMap<Mesh, boolean>()), baseRay = useRef(new WeakMap<Mesh, Mesh['raycast']>());
  const key = useRef(''), done = useRef(false), frames = useRef(0), visibleIDs = useRef<string[]>([]), unlabelled = useRef<string[]>([]);
  useLayoutEffect(() => {
    const previous = scene.environment, intensity = scene.environmentIntensity, room = new RoomEnvironment(), pmrem = new PMREMGenerator(gl), image = pmrem.fromScene(room, .05);
    scene.environment = image.texture; scene.environmentIntensity = .4; scene.add(target); room.dispose(); pmrem.dispose();
    return () => { scene.environment = previous; scene.environmentIntensity = intensity; image.dispose(); scene.remove(target); };
  }, [scene, gl, target]);
  useEffect(() => () => { for (const [object, pose] of rest.current) { object.position.copy(pose.position); object.quaternion.copy(pose.quaternion); object.scale.copy(pose.scale); } }, []);
  useFrame(() => {
    const model = root.current; if (!model) return;
    const next = [mode, revision, focusPart, size.width, size.height].join(':');
    if (key.current !== next) {
      key.current = next; done.current = false; frames.current = 0;
      for (const [object, pose] of rest.current) { object.position.copy(pose.position); object.quaternion.copy(pose.quaternion); object.scale.copy(pose.scale); }
    }
    if (done.current) { const orbit = controls as unknown as { target: Vector3 } | null; const distance = camera.position.distanceTo(orbit?.target ?? new Vector3()); camera.near = Math.max(.02, Math.min(10, distance / 50)); camera.far = Math.max(1000, distance * 8); camera.updateProjectionMatrix(); onReady?.({ root: model, camera, visibleIDs: visibleIDs.current, unlabelled: unlabelled.current, mode }); return; }
    const ids = new Set<string>(), unknown = new Set<string>(); let fontsReady = true;
    model.traverse(object => {
      const mesh = object as Mesh; if (!mesh.isMesh) return;
      if (!baseVisible.current.has(mesh)) baseVisible.current.set(mesh, mesh.visible);
      if (!baseRay.current.has(mesh)) baseRay.current.set(mesh, mesh.raycast);
      const id = recycling82GuideOwner(mesh);
      let authoredVisible = !!baseVisible.current.get(mesh);
      for (let n: Object3D | null = mesh.parent; n; n = n.parent) { const m = n as Mesh; if (!(m.isMesh ? baseVisible.current.get(m) ?? m.visible : n.visible)) authoredVisible = false; }
      if (authoredVisible && !('text' in mesh) && !mesh.userData.inspectionOverlay && !recycling82PartsRegistry.has(id)) unknown.add(mesh.name || mesh.parent?.name || mesh.uuid);
      const inKit = !!baseVisible.current.get(mesh) && recycling82GuideKeep(mode, id) && !mesh.userData.inspectionOverlay;
      if (inKit) ids.add(id);
      mesh.visible = inKit && (!focusPart || id === focusPart);
      mesh.raycast = mesh.visible ? baseRay.current.get(mesh)! : noop;
      if (mesh.visible) { if ('text' in mesh && !(mesh as any).textRenderInfo) fontsReady = false; }
    });
    if (frames.current === 0) {
      const pack = (name: string, x: number, z: number, faceFront = false) => {
        const object = model.getObjectByName(name); if (!object?.parent) return;
        if (!rest.current.has(object)) rest.current.set(object, { position: object.position.clone(), quaternion: object.quaternion.clone(), scale: object.scale.clone() });
        if (faceFront) { object.parent.updateWorldMatrix(true, false); object.quaternion.copy(object.parent.getWorldQuaternion(new Quaternion()).invert()); }
        model.updateWorldMatrix(true, true); const bounds = meshBounds(object); if (bounds.isEmpty()) return;
        const centre = bounds.getCenter(new Vector3()), wanted = object.getWorldPosition(new Vector3()).add(new Vector3(x - centre.x, -bounds.min.y, z - centre.z));
        object.position.copy(object.parent.worldToLocal(wanted)); object.updateWorldMatrix(true, true);
      };
      if (mode === 'reader') pack('rv82-color-reader', 0, 0, true);
      if (mode === 'lamp') { pack('rv82-white-led-unit', -12, 0, true); pack('rv82-lamp-resistor-unit', 12, 0); }
      if (mode === 'optics') for (const [i, id] of ['intake-emitter', 'intake-receiver', 'exit-0-emitter', 'exit-0-receiver', 'exit-1-emitter', 'exit-1-receiver', 'exit-2-emitter', 'exit-2-receiver'].entries()) pack('rv82-' + id + '-frame', i % 2 ? 23 : -23, Math.floor(i / 2) * 28 - 42, true);
      if (mode === 'servos') { pack('rv82-hold-drive-frame', -35, 0, true); pack('rv82-swivel-drive-frame', 35, 0, true); }
      if (mode === 'supply') { pack('rv82-source-module', 0, 20); pack('rv82-motor-5V-module', 0, -15); pack('rv82-motor-GND-module', 0, -29); }
      model.updateWorldMatrix(true, true);
    }
    const whole = meshBounds(model), box = focusPart ? meshBounds(model, focusPart) : whole;
    if (box.isEmpty()) return;
    const centre = box.getCenter(new Vector3()), dimensions = whole.getSize(new Vector3());
    if (floor.current) { floor.current.position.set(whole.getCenter(new Vector3()).x, whole.min.y - .15, whole.getCenter(new Vector3()).z); floor.current.scale.set(Math.max(40, dimensions.x * 5), Math.max(40, dimensions.z * 5), 1); }
    if (light.current) {
      const radius = Math.max(12, dimensions.x / 2, dimensions.y / 2, dimensions.z / 2), mid = whole.getCenter(new Vector3());
      light.current.position.copy(mid).add(new Vector3(1.3, 2.1, 1.7).multiplyScalar(radius)); target.position.copy(mid); target.updateWorldMatrix(true, true);
      const shadow = light.current.shadow, c = shadow.camera as OrthographicCamera;
      c.left = c.bottom = -radius * 1.7; c.right = c.top = radius * 1.7; c.near = .1; c.far = radius * 8; c.updateProjectionMatrix(); shadow.normalBias = radius / 1500; shadow.needsUpdate = true;
    }
    const direction = focusPart ? camera.position.clone().sub(centre).normalize() : new Vector3(...(mode === 'uno' || mode === 'wiring' ? [.35, 1.6, 1] : mode === 'reader' ? [.45, .45, 1.3] : mode === 'lamp' || mode === 'servos' ? [.6, .8, 1.3] : mode === 'cover' ? [.9, .65, 1.3] : mode === 'structure' ? [.8, .7, 1.3] : [.8, 1.1, 1.3]) as [number, number, number]).normalize();
    const right = new Vector3(0, 1, 0).cross(direction).normalize(), up = direction.clone().cross(right), tan = Math.tan(camera.fov * Math.PI / 360) * .84, aspect = size.width / size.height;
    let distance = 10;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const delta = new Vector3(x, y, z).sub(centre); distance = Math.max(distance, delta.dot(direction) + Math.max(Math.abs(delta.dot(right)) / (tan * aspect), Math.abs(delta.dot(up)) / tan));
    }
    camera.near = Math.max(.02, Math.min(10, distance / 50)); camera.far = Math.max(1000, distance * 8); camera.position.copy(centre).addScaledVector(direction, distance); camera.lookAt(centre); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const orbit = controls as unknown as { target: Vector3; update: () => void } | null; orbit?.target.copy(centre); orbit?.update();
    unlabelled.current = [...unknown];
    visibleIDs.current = [...ids].filter(id => recycling82PartsRegistry.has(id));
    if (++frames.current >= 8 && fontsReady) { done.current = true; onReady?.({ root: model, camera, visibleIDs: visibleIDs.current, unlabelled: unlabelled.current, mode }); }
  }, -.01);
  return <>
    <color attach="background" args={['#f5f2fb']} />
    <hemisphereLight args={['#f0f3ff', '#424154', .55]} />
    <directionalLight ref={light} target={target} color="#fff3e3" intensity={1.9} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-.0001} />
    <directionalLight position={[-350, 400, -200]} color="#ddd8ff" intensity={.35} />
    <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1, 1]} /><meshStandardMaterial color="#f5f2fb" roughness={.9} /></mesh>
    <group ref={root} name="recycling82-guide-hardware" onClick={e => { const id = recycling82GuideOwner(e.object); if (recycling82PartsRegistry.has(id)) { e.stopPropagation(); choose(id, e); } }}>
      <Hardware referenceKind={null} selected={selected} choose={choose} gate={0} yaw={0} windowOn={false} jams={[false, false, false]} coreMotions={motions} coreInspect="" sourceOn={false} onSource={noop} sourcePowered={false} lampLit={false} usb={{ motion: usb, powered: false, status: 'Disconnected matched kit reference' }} />
    </group>
  </>;
}
