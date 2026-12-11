import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Raycaster, Vector3, type Group, type Object3D } from 'three';
import { Recycling82AnchoredLabel } from './Recycling82WorldLabel';
import Scene from './Recycling82GuideScene';
import { recycling82PartsRegistry as parts } from './recycling82-parts-registry';
import { recycling82GuideReferences, type R82GuideMode } from '../data/recycling82-guide-kit';
import { recycling82PointerEvents } from './recycling82-pointer-events';
import './room-guide-kit.css';
function Caption({ selected, hit }: { selected: string; hit: { current: { object: Object3D; local: Vector3 } | null } }) {
  const anchor = useRef<Group>(null), label = useRef<HTMLSpanElement>(null), ray = useRef(new Raycaster());
  useFrame(({ camera, scene }) => {
    if (!anchor.current) return;
    const root = scene.getObjectByName('recycling82-guide-hardware'), picked = hit.current;
    if (!root || !selected || !picked?.object.parent) { anchor.current.visible = false; if(label.current)label.current.hidden=true; return; }
    const point = picked.object.localToWorld(picked.local.clone()), from = camera.getWorldPosition(new Vector3()), distance = from.distanceTo(point);
    ray.current.set(from, point.clone().sub(from).normalize()); ray.current.near = .001; ray.current.far = distance + .03;
    const first = ray.current.intersectObjects(root.children, true)[0]; anchor.current.visible = !first || first.distance >= distance - Math.max(.03, distance * .001); anchor.current.position.copy(point); if(label.current)label.current.hidden=!anchor.current.visible;
  });
  return selected ? <group ref={anchor}><Recycling82AnchoredLabel anchor={anchor}><span ref={label} className="hws-floating-label">{parts.get(selected)?.label}</span></Recycling82AnchoredLabel></group> : null;
}
export default function Recycling82GuidePartView({ index }: { index: number }) {
  const ref = recycling82GuideReferences[index], initial = ref?.id ?? 'cover';
  const [mode, setMode] = useState<R82GuideMode>(initial), [selected, setSelected] = useState(''), [focus, setFocus] = useState<string | null>(null), [available, setAvailable] = useState<string[]>([]), [ready, setReady] = useState(false), [revision, reset] = useState(0);
  const hit = useRef<{ object: Object3D; local: Vector3 } | null>(null);
  const choose = useCallback((id: string, event?: ThreeEvent<MouseEvent>) => { setSelected(id); hit.current = event ? { object: event.object, local: event.object.worldToLocal(event.point.clone()) } : null; }, []);
  useEffect(() => { setMode(initial); setSelected(''); setFocus(null); hit.current = null; setReady(false); }, [index, initial]);
  const part = parts.get(selected || focus || ref?.part || 'rv82-feed-collar');
  return <div className="room-guide-part" data-recycling82-guide={index} data-ready={ready}>
    <div className="room-guide-canvas"><Canvas shadows events={recycling82PointerEvents} camera={{ fov: 40, near: .1, far: 4000 }} dpr={[1, 1.5]}>
      <Scene {...{ mode, selected, choose, revision }} focusPart={focus} onReady={api => { (window as any).__recycling82GuidePart = { ...api, index, selected, parts, hit: hit.current }; if (!ready) { setAvailable(api.visibleIDs); setReady(true); } }} />
      <OrbitControls makeDefault enableDamping={false} minDistance={.3} maxDistance={6000} /><Caption {...{ selected, hit }} />
    </Canvas></div>
    <div className="room-guide-tools"><span>Drag to rotate · scroll to zoom · select an actual part</span>
      <label>Inspect part<select aria-label="Inspect actual recycling component part" value={focus ?? ''} onChange={e => { setFocus(e.target.value || null); setSelected(''); hit.current = null; setReady(false); reset(v => v + 1); }}><option value="">Whole component</option>{available.map(id => <option key={id} value={id}>{parts.get(id)?.label ?? id}</option>)}</select></label>
      <button disabled={!selected} onClick={() => { setFocus(selected); setReady(false); reset(v => v + 1); }}>Focus selected part</button><button onClick={() => { setFocus(null); setReady(false); reset(v => v + 1); }}>Whole component</button>
    </div>
    <article><strong>{part?.label ?? 'Select a visible part'}</strong><p>{part?.description}</p>
      <small>Matched workshop geometry · USB unplugged · separate motor source off. The component images use this same model. Optical units, servo drives, lamp/resistor and supply units are spaced or turned for identification while their prepared internal joints stay together. Select a visible surface to inspect its function and connections. Focus isolates that actual part; Whole component restores its neighbours.</small>
    </article>
  </div>;
}
