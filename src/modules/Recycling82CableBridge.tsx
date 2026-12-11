import { useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { Shape } from 'three';
import { recycling82CoreLeads, recycling82ExitPrefix } from '../data/recycling82-core-harness';
import { recycling82VisibleRaycast } from './recycling82-visible-raycast';

/** Prepared insulating carriers support the existing long cable routes.
 * These are mounting parts, not electrical joins or replacement wires. */
export const recycling82CableBridgeParts = new Map([
  ['rv82-intake-bridge', {
    id: 'rv82-intake-bridge', label: 'Intake cable bridge · insulating frame',
    description: 'Two factory-bonded uprights and a top rail carry the five intake leads above the reading chamber. The separate adhesive pads meet the sorter base and controller extension. This frame keeps wiring clear of the sample opening and moving trough; it carries no current. Adhesion and structural strength are not simulated.',
  }],
  ['rv82-intake-wire-comb', {
    id: 'rv82-intake-wire-comb', label: 'Five-channel intake wire cradle',
    description: 'Follow the five separate open channels: emitter 5V and ground, then receiver 5V, ground and OUT. Lay each insulated wire into its own cradle from above; the removable end contacts do not need to pass through a closed hole. The printed arms share an insulating spine under the bridge rail. The wires remain electrically separate.',
  }],
]);
export const recycling82IntakeCradles = [
  { wire: 'intake-emitter-power', y: 235, z: -45.9 },
  { wire: 'intake-emitter-return', y: 238, z: -42.9 },
  { wire: 'intake-receiver-power', y: 241, z: 45.9 },
  { wire: 'intake-receiver-return', y: 244, z: 42.9 },
  { wire: 'intake-receiver-signal', y: 247, z: 39.9 },
] as const;

type Seat = { wire: string; y: number; z: number };
const colorSeats: Seat[] = [
  { wire: 'color-VIN', y: 25, z: -6.35 }, { wire: 'color-GND', y: 27, z: -1.27 },
  { wire: 'color-SCL', y: 29, z: 1.27 }, { wire: 'color-SDA', y: 31, z: 3.81 },
  { wire: 'lamp-anode', y: 33, z: 6.73 }, { wire: 'lamp-return', y: 35, z: 9.27 },
];
const servoSeats: Seat[] = [
  { wire: 'hold-servo-power', y: 20, z: -90 }, { wire: 'hold-servo-return', y: 23, z: -93 },
  { wire: 'hold-servo-signal', y: 26, z: -96 }, { wire: 'swivel-servo-power', y: 18, z: -81 },
  { wire: 'swivel-servo-return', y: 15, z: -84 }, { wire: 'swivel-servo-signal', y: 12, z: -87 },
];
const exitSeats = recycling82CoreLeads.slice(27).map((lead, offset) => {
  const { points } = recycling82ExitPrefix(offset + 27, [0, 0]);
  return { wire: lead.id, y: points[5][1], z: points[5][2], fromX: points[5][0], toX: points[6][0] };
});
const racks = [
  { id: 'rv82-color-wire-rack', x: 150, z: 1.46, depth: 26, top: 9, seats: colorSeats, label: 'Colour reader & lamp cable support', description: 'Six open, separate cradles keep the colour-reader power, I²C clock/data and two lamp leads above the base. Follow each coloured jacket to its own removable contact. This insulating carrier does not connect neighbouring wires.' },
  ...[-80, 60, 200].map((x, i) => ({ id: 'rv82-servo-wire-rack-' + i, x, z: -88.5, depth: 23, top: 6.8, seats: servoSeats, label: 'Front servo cable support ' + (i + 1), description: 'Six open cradles retain the two servos’ separate positive, return and signal wires along the front edge. Three spaced carriers support the long runs; they keep the moving output couplings and trough unobstructed. The carrier is insulating and is fixed by its prepared adhesive pad.' })),
  ...[-80, 60, 165].map((x, i) => ({ id: 'rv82-exit-wire-rack-' + i, x, z: 263.4, depth: 25, top: 5, seats: exitSeats.filter(s => x > Math.min(s.fromX, s.toX) + 2 && x < Math.max(s.fromX, s.toX) - 2), label: 'Rear detector cable support ' + (i + 1), description: 'This open-channel insulating comb supports only the exit-detector wires that pass this station. Each cradle follows one existing jacket; it does not make an electrical connection. The low rear extension carries these spaced supports beyond the collection trays.' })),
];
recycling82CableBridgeParts.set('rv82-cable-rear-extension', { id: 'rv82-cable-rear-extension', label: 'Rear cable-support extension', description: 'This prepared level extension meets the rear edge of both base sections. It carries the three exit-detector cable combs underneath their existing routes. Keep it level with the base before placing the adhesive-backed carriers. Structural joining and load strength are not simulated.' });
for (const rack of racks) recycling82CableBridgeParts.set(rack.id, { id: rack.id, label: rack.label, description: rack.description });

type Props = { selected: string; choose: (id: string, e?: ThreeEvent<MouseEvent>) => void };
export default function Recycling82CableBridge({ selected, choose }: Props) {
  const cradle = useMemo(() => {
    const s = new Shape(), outer = 1.2, inner = .5;
    s.moveTo(-outer, .35); s.lineTo(-outer, 0);
    s.absarc(0, 0, outer, Math.PI, Math.PI * 2, false);
    s.lineTo(outer, .35); s.lineTo(inner, .35); s.lineTo(inner, 0);
    s.absarc(0, 0, inner, 0, -Math.PI, true);
    s.lineTo(-inner, .35); s.closePath();
    return s;
  }, []);
  const color = (id: string, normal: string) => selected === id ? '#bd95f4' : normal;
  const pick = (id: string) => (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); choose(id, e); };
  const box = (name: string, p: [number, number, number], size: [number, number, number], c: string) => (
    <mesh name={name} position={p} raycast={recycling82VisibleRaycast} castShadow receiveShadow>
      <boxGeometry args={size} /><meshStandardMaterial color={c} roughness={.58} />
    </mesh>
  );
  const frame = 'rv82-intake-bridge', comb = 'rv82-intake-wire-comb';
  return <group name="rv82-cable-retention">
    <group name={frame + '-part'} userData={{ partId: frame }} onClick={pick(frame)}>
      {[-100, 290].map((x, i) => <group key={x}>
        {box(frame + '-pad-' + i, [x, 4.5, 10], [16, 1, 24], color(frame, '#554b66'))}
        {box(frame + '-foot-' + i, [x, 6, 10], [16, 2, 24], color(frame, '#8b739e'))}
        {box(frame + '-post-' + i, [x, 129.5, 10], [6, 245, 6], color(frame, '#a38bb8'))}
      </group>)}
      {box(frame + '-rail', [95, 255, 10], [396, 6, 6], color(frame, '#8b739e'))}
    </group>
    <group name={comb + '-part'} userData={{ partId: comb }} onClick={pick(comb)}>
      {box(comb + '-spine', [100, 242.4, 10], [3, 19.2, 3], color(comb, '#70518f'))}
      {recycling82IntakeCradles.map(({ wire, y, z }) => <group key={wire}>
        {box(comb + '-arm-' + wire, [100, y - 1.2, (10 + z) / 2], [3, 1.2, Math.abs(z - 10)], color(comb, '#8d74a3'))}
        <mesh userData={{ wireId: wire }} name={comb + '-cradle-' + wire} position={[98.5, y, z]} rotation={[0, Math.PI / 2, 0]} raycast={recycling82VisibleRaycast} castShadow receiveShadow>
          <extrudeGeometry args={[cradle, { depth: 3, bevelEnabled: false, curveSegments: 20 }]} />
          <meshStandardMaterial color={color(comb, '#a58aba')} roughness={.62} />
        </mesh>
      </group>)}
    </group>
    <group name="rv82-cable-rear-extension-part" userData={{ partId: 'rv82-cable-rear-extension' }} onClick={pick('rv82-cable-rear-extension')}>
      {box('rv82-cable-rear-extension-solid', [60, 2, 260], [480, 4, 40], color('rv82-cable-rear-extension', '#cbbfae'))}
    </group>
    {racks.map(rack => <group key={rack.id} name={rack.id + '-part'} userData={{ partId: rack.id }} onClick={pick(rack.id)}>
      {box(rack.id + '-pad', [rack.x, 4.2, rack.z], [10, .4, rack.depth], color(rack.id, '#554b66'))}
      {box(rack.id + '-foot', [rack.x, (4.4 + rack.top) / 2, rack.z], [10, rack.top - 4.4, rack.depth], color(rack.id, '#8b739e'))}
      {rack.seats.map(({ wire, y, z }) => <group key={wire}>
        {box(rack.id + '-stem-' + wire, [rack.x, (rack.top + y - 1.2) / 2, z], [3, y - 1.2 - rack.top, 1.2], color(rack.id, '#8d74a3'))}
        <mesh userData={{ wireId: wire }} name={rack.id + '-cradle-' + wire} position={[rack.x - 1.5, y, z]} rotation={[0, Math.PI / 2, 0]} raycast={recycling82VisibleRaycast} castShadow receiveShadow>
          <extrudeGeometry args={[cradle, { depth: 3, bevelEnabled: false, curveSegments: 20 }]} />
          <meshStandardMaterial color={color(rack.id, '#a58aba')} roughness={.62} />
        </mesh>
      </group>)}
    </group>)}
  </group>;
}
