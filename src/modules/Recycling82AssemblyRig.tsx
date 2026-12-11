import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Matrix4, type Mesh, type Object3D } from 'three';
import { recycling82AssemblyDuration, recycling82AssemblyLast, recycling82AssemblyStages, recycling82AssemblyTargets, recycling82AssemblyWithdrawals, type R82AssemblyClock } from '../data/recycling82-assembly';
import type { R82CoreFit } from '../data/recycling82-core-harness';
import { recycling82ObserveCoreHarness } from './recycling82-core-observation';
import { recycling82ObserveDriveCouplings } from './recycling82-drive-observation';
import { recycling82ObserveBeams } from './recycling82-beam-observation';
import { recycling82ObserveSurfaces } from './recycling82-surface-observation';
import { recycling82ObserveOpticalPigtails } from './recycling82-optical-pigtail-observation';
import { recycling82ObserveServoPigtails } from './recycling82-servo-pigtail-observation';
import { recycling82NameLookup } from './recycling82-name-lookup';

export type R82AssemblySnapshot = {
  stage: number; progress: number; settled: boolean; missing: string[]; misplaced: string[];
  uncovered: string[]; leads: number; seated: number; wireSeated: boolean; ready: boolean;
};
export const recycling82AssemblyRest = (): R82AssemblySnapshot => ({ stage: 0, progress: 0, settled: false, missing: [], misplaced: [], uncovered: [], leads: 0, seated: 0, wireSeated: false, ready: false });
const targetStage = new Map(recycling82AssemblyStages.flatMap((stage, index) => stage.targets.map(t => [t.name, index] as const)));
const visible = (object: Object3D) => { for (let n: Object3D | null = object; n; n = n.parent) if (!n.visible) return false; return true; };
const physical = (object: Object3D): object is Mesh => !!(object as Mesh).isMesh && !('text' in object);

export default function Recycling82AssemblyRig({ clock, motions, onChange }: {
  clock: { current: R82AssemblyClock }; motions: R82CoreFit; onChange: (snapshot: R82AssemblySnapshot) => void;
}) {
  const bases = useRef(new Map<Object3D, { matrix: Matrix4; auto: boolean; visible: boolean }>());
  const meshes = useRef(new Map<Mesh, number>()), last = useRef(''), active = useRef(false), pending = useRef(false), reported = useRef('');
  const restore = () => {
    for (const [object, base] of bases.current) {
      object.matrix.copy(base.matrix); object.matrix.decompose(object.position, object.quaternion, object.scale);
      object.matrixAutoUpdate = base.auto; object.visible = base.visible;
    }
  };
  useLayoutEffect(() => () => restore(), []);
  useFrame(({ scene }, dt) => {
    const c = clock.current, root = scene.getObjectByName('rv82-mechanical-kit');
    if (!root) return;
    if (!c.enabled) { if (active.current) { restore(); root.updateWorldMatrix(true, true); active.current = false; } return; }
    const find = recycling82NameLookup(root);
    active.current = true;
    // Capture every target before hiding any parent. Later child fastening steps
    // can then remain separate from their already placed prepared sensor unit.
    for (const name of targetStage.keys()) {
      const object = find(name);
      if (!object || bases.current.has(object)) continue;
      object.updateMatrix(); bases.current.set(object, { matrix: object.matrix.clone(), auto: object.matrixAutoUpdate, visible: object.visible });
      object.traverse(child => { if (physical(child) && visible(child)) meshes.current.set(child, child.geometry.index?.count ?? child.geometry.attributes.position.count); });
    }
    if (!c.paused) c.elapsed = Math.min(recycling82AssemblyDuration, c.elapsed + Math.min(dt, .1) * 1000);
    const progress = c.elapsed / recycling82AssemblyDuration;
    for (const [node, travel] of recycling82AssemblyWithdrawals(c.stage, progress)) {
      const motion = motions.get(node); if (motion) { motion.current = travel; motion.target = travel; }
    }
    for (const target of recycling82AssemblyTargets(c.stage, progress)) {
      const object = find(target.name), base = object && bases.current.get(object);
      if (!object || !base) continue;
      object.visible = target.visible;
      // Connector and tube engines own their actual service travel. Giving
      // their movers a frozen matrix would mask contact engagement changes.
      if (target.name.startsWith('rv82-core-')) continue;
      object.matrix.copy(new Matrix4().makeTranslation(...target.offset).multiply(base.matrix));
      object.matrixAutoUpdate = false;
    }
    root.updateWorldMatrix(true, true);
    const key = [c.request, c.stage, Math.floor(progress * 4), c.paused].join(':');
    if (key !== last.current || progress === 1) { last.current = key; pending.current = true; }
  }, -.55);
  useFrame(({ scene }) => {
    const c = clock.current, root = scene.getObjectByName('rv82-mechanical-kit');
    if (!c.enabled || !root || !pending.current) return;
    pending.current = false; root.updateWorldMatrix(true, true);
    const find = recycling82NameLookup(root);
    const progress = c.elapsed / recycling82AssemblyDuration, settled = progress === 1, missing: string[] = [], misplaced: string[] = [], uncovered: string[] = [];
    const expected = (object: Object3D) => { for (let n: Object3D | null = object; n && n !== root; n = n.parent) { const at = targetStage.get(n.name); if (at !== undefined && at > c.stage) return false; } return true; };
    for (const [name, at] of targetStage) {
      const object = find(name), base = object && bases.current.get(object);
      if (!object || !base) { missing.push(name); continue; }
      if (settled && at <= c.stage && (!visible(object) || object.matrix.elements.some((v, i) => Math.abs(v - base.matrix.elements[i]) > 1e-6))) misplaced.push(name);
    }
    if (settled) for (const [mesh, count] of meshes.current) {
      if (!expected(mesh)) continue;
      const actual = mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count;
      if (!mesh.parent || !visible(mesh) || actual !== count || mesh.geometry.drawRange.start !== 0 || mesh.geometry.drawRange.count < actual) missing.push(mesh.name || mesh.parent?.name || mesh.uuid);
    }
    const harness = settled ? recycling82ObserveCoreHarness(root) : null;
    const leads = harness?.leads.filter(l => l.conducting).length ?? 0, seated = harness?.ends.filter(e => e.engaged && e.tie).length ?? 0;
    const wire = recycling82AssemblyStages[c.stage].wire, wireSeated = !wire || !!harness?.leads.find(l => l.id === wire)?.conducting;
    let ready = false;
    if (settled && c.stage === recycling82AssemblyLast) {
      root.traverse(object => {
        if (!physical(object) || !visible(object)) return;
        let covered = false; for (let n: Object3D | null = object; n && n !== root; n = n.parent) if (targetStage.has(n.name)) covered = true;
        if (!covered) uncovered.push(object.name || object.parent?.name || object.uuid);
      });
      const drives = recycling82ObserveDriveCouplings(root), beams = recycling82ObserveBeams(root), surfaces = recycling82ObserveSurfaces(root), optical = recycling82ObserveOpticalPigtails(root), servo = recycling82ObserveServoPigtails(root);
      ready = !missing.length && !misplaced.length && !uncovered.length && leads === 42 && seated === 84 && !!harness?.resistor.connected && drives.length === 2 && drives.every(d => d.connected && Math.abs(d.angle) < .001) && beams.length === 4 && beams.every(b => b.aligned && !b.blocked) && !surfaces.faults.length && optical.length === 20 && optical.every(p => p.connected) && servo.length === 6 && servo.every(p => p.connected);
    }
    const snapshot = { stage: c.stage, progress, settled, missing, misplaced, uncovered, leads, seated, wireSeated, ready };
    (window as any).__recycling82Assembly = { ...snapshot, clock: c, stages: recycling82AssemblyStages.length };
    const reportKey = JSON.stringify([c.request, snapshot]);
    if (reportKey !== reported.current) { reported.current = reportKey; onChange(snapshot); }
  }, -.15);
  return null;
}
