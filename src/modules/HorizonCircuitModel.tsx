import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { Shape, Path, TubeGeometry, Vector3, type Group, type Curve } from 'three';
import Uno from './BluetoothCarUno';
import Breadboard from './BluetoothMiniBreadboard';
import { PortEnd } from './LightInterlockWires';
import { rewriteCubeSatTube } from './cubesat-tube-motion';
import { trackerUnoProgrammingRotations } from '../data/solar-tracker-uno';
import { horizonCircuitLayout as L, horizonUnoMounts, horizonBreadHole, horizonSupplyInputs, horizonServoPole, horizonElectricalFit, horizonWithdrawal, horizonJumpers, horizonJumperEnds, horizonJumperCurve, horizonSensorLeads, horizonSensorRoute, horizonServoPlug, horizonServoLead, type HorizonCircuitPose, type HorizonWire } from '../data/horizon-circuit';
import type { HorizonPoint as P } from '../data/horizon-optics';
const font = new URL('./fonts/NotoSans-Regular.ttf', document.baseURI).href;
type Pick = {
    selected: string;
    choose: (id: string) => void;
};
function Tag({ id, choose, children }: {
    id: string;
    choose: Pick['choose'];
    children: ReactNode;
}) { return <group name={id} userData={{ partId: id }} onClick={e => { e.stopPropagation(); choose(id); }}>{children}</group>; }
function Solid({ id, at, size, color, selected, metal = 0 }: {
    id: string;
    at: P;
    size: P;
    color: string;
    selected: string;
    metal?: number;
}) { return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={id === selected ? '#b78be8' : color} metalness={metal} roughness={metal ? .34 : .62}/></mesh>; }
function Print({ text, at, size = 1.6, color = '#dcd7ed' }: {
    text: string;
    at: P;
    size?: number;
    color?: string;
}) { return <Text ref={m => { if (m)
    m.gpuAccelerateSDF = false; }} raycast={() => { }} font={font} position={at} rotation={[-Math.PI / 2, 0, 0]} fontSize={size} color={color}>{text}</Text>; }
function rectangular(w: number, h: number) { const s = new Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); return s; }
function squareHole(s: Shape, x: number, z: number, w: number) { const p = new Path(); p.moveTo(x - w / 2, -z - w / 2); p.lineTo(x - w / 2, -z + w / 2); p.lineTo(x + w / 2, -z + w / 2); p.lineTo(x + w / 2, -z - w / 2); p.closePath(); s.holes.push(p); }
const coverOptions = { depth: 1, bevelEnabled: false, curveSegments: 16 }, socketOptions = { depth: 5, bevelEnabled: false }, plugOptions = { depth: 7, bevelEnabled: false }, supportOptions = { depth: 6.2, bevelEnabled: false, curveSegments: 20 };
function Source({ selected, choose, on, onToggle }: {
    on: boolean;
    onToggle?: () => void;
} & Pick) {
    const shapes = useMemo(() => { const cover = rectangular(60, 38), socket = rectangular(2.54, 2.54); squareHole(socket, 0, 0, 1.3); for (const input of Object.values(horizonSupplyInputs))
        squareHole(cover, input[0] - L.supply[0], input[2] - L.supply[2], 1.3); for (const lane of [-1, 0, 1]) {
        const p = new Path();
        p.absarc(lane * 2.54, -8, .5, 0, 2 * Math.PI, true);
        cover.holes.push(p);
    } return { cover, socket }; }, []), box = (id: string, at: P, size: P, color: string) => <Solid {...{ id, at, size, color, selected }}/>, c = (id: string, color: string) => id === selected ? '#b78be8' : color;
    return <group name="horizon-source-hardware" position={L.supply}>
 <Tag id="horizon-servo-source" choose={choose}>{box('horizon-servo-source', [0, .5, 0], [60, 1, 38], '#252e47')}{[-1, 1].map(side => <group key={side}>{box('horizon-servo-source', [side * 29.5, 10, 0], [1, 18, 38], '#303a54')}{box('horizon-servo-source', [0, 10, side * 18.5], [58, 18, 1], '#303a54')}</group>)}</Tag>
 <Tag id="horizon-source-cover" choose={choose}><mesh position={[0, 19, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow><extrudeGeometry args={[shapes.cover, coverOptions]}/><meshStandardMaterial color={c('horizon-source-cover', '#40405d')} roughness={.55}/></mesh>{[-26, 26].flatMap(x => [-15, 15].map(z => <mesh key={x + ',' + z} position={[x, 20.4, z]}><cylinderGeometry args={[1.3, 1.3, .8, 20]}/><meshStandardMaterial color={c('horizon-source-cover', '#b0b7c4')} metalness={.7} roughness={.3}/></mesh>))}<Print text="ATLAS / SERVO 5V" at={[8, 20.1, -12]} size={2}/><Print text={on ? '5.00 V / ON' : 'OUTPUT OFF'} at={[10, 20.1, -4]} size={2.4} color={on ? '#8bd9bc' : '#c5c8da'}/></Tag>
 <group name="horizon-source-switch" userData={{ partId: 'horizon-source-switch' }} onClick={e => { e.stopPropagation(); choose('horizon-source-switch'); onToggle?.(); }}>{box('horizon-source-switch', [19, 20.5, 10], [10, 1, 6], '#20283c')}{box('horizon-source-switch', [19 + (on ? 2 : -2), 21.7, 10], [4, 1.4, 4], on ? '#ab7cdd' : '#69758b')}</group>
 <Tag id="horizon-source-led" choose={choose}><mesh position={[27, 20.2, 10]}><cylinderGeometry args={[1, 1, .4, 20]}/><meshStandardMaterial color={c('horizon-source-led', on ? '#71d1ad' : '#385452')} emissive={on ? '#42b28e' : '#000'} emissiveIntensity={on ? .8 : 0}/></mesh></Tag>
 {Object.entries(horizonSupplyInputs).map(([name, p]) => <group key={name} position={[p[0] - L.supply[0], 20, p[2] - L.supply[2]]}><Tag id={'horizon-source-input-' + name} choose={choose}><mesh rotation={[-Math.PI / 2, 0, 0]}><extrudeGeometry args={[shapes.socket, socketOptions]}/><meshStandardMaterial color={c('horizon-source-input-' + name, '#242b39')} roughness={.6}/></mesh>{[-1, 1].map(side => box('horizon-source-input-' + name, [side * .35, 2, 0], [.12, 2, .8], '#b7a779'))}</Tag><Print text={name} at={[0, .1, -3]} size={1.1}/></group>)}
 {box('horizon-servo-source', [0, 21.25, 8], [7.62, 2.5, 2.54], '#252d38')}{([-1, 0, 1] as const).map((lane, i) => <group key={lane}><Tag id={'horizon-source-pole-' + lane} choose={choose}><mesh name={'horizon-source-pole-' + lane + '-pin'} position={[lane * 2.54, 21.875, 8]}><boxGeometry args={[.64, 8.75, .64]}/><meshStandardMaterial color={c('horizon-source-pole-' + lane, '#b9aa7a')} metalness={.8} roughness={.3}/></mesh></Tag><Print text={['−', '+', 'S'][i]} at={[lane * 2.54, 20.05, 12.5]} size={1.2}/></group>)}
 </group>;
}
function Male({ id, at, selected, choose }: {
    id: string;
    at: Vector3;
} & Pick) { const port = { label: id, node: id, at: [0, 0, 0] as P, axis: [0, 1, 0] as P, kind: 'male' as const }; return <Tag id={id} choose={choose}><group name={id + '-contact'} position={at} userData={{ wireEntry: at.toArray(), pinTip: [at.x, at.y - 9, at.z] }}><PortEnd {...{ id, selected, port }}/></group></Tag>; }
function Jumper({wire,pose,livePose,selected,choose}:{wire:HorizonWire;pose:HorizonCircuitPose;livePose:RefObject<HorizonCircuitPose>}&Pick){
 const initial=useMemo(()=>horizonJumperCurve(wire,pose),[wire]),geometry=useMemo(()=>new TubeGeometry(initial,96,.45,8,false),[initial]),root=useRef<Group>(null),last=useRef(''),ends=horizonJumperEnds(wire,pose),id='horizon-wire-'+wire.id;
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(()=>{if(!root.current)return;const p=livePose.current,signature=horizonWithdrawal(p,id+'-from')+'/'+horizonWithdrawal(p,id+'-to');if(signature===last.current)return;const curve=horizonJumperCurve(wire,p),ends=horizonJumperEnds(wire,p);rewriteCubeSatTube(geometry,curve);for(let i=0;i<2;i++){const o=root.current.getObjectByName(id+(i?'-to':'-from')+'-contact');if(o){o.position.copy(ends[i]);o.userData={wireEntry:ends[i].toArray(),pinTip:[ends[i].x,ends[i].y-9,ends[i].z]};}}root.current.userData={length:curve.getLength(),nominalLength:wire.length};last.current=signature;},-.2);
 if(horizonElectricalFit(pose.assembly,id+'-from')===0)return null;
 return <group ref={root} name={id+'-assembly'}><Tag id={id} choose={choose}><mesh geometry={geometry} castShadow><meshStandardMaterial color={selected===id?'#b78be8':wire.color} roughness={.5}/></mesh></Tag><Male id={id+'-from'} at={ends[0]} {...{selected,choose}}/><Male id={id+'-to'} at={ends[1]} {...{selected,choose}}/></group>;
}
function SensorLead({ lead, pose, livePose, heading, selected, choose }: {
    lead: typeof horizonSensorLeads[number];
    pose: HorizonCircuitPose;
    livePose: RefObject<HorizonCircuitPose>;
    heading: RefObject<{
        pose: number;
    }>;
} & Pick) {
    const initial = useMemo(() => horizonSensorRoute(lead, heading.current.pose, pose), [lead]), geometry = useMemo(() => new TubeGeometry(initial.curve, 180, .45, 8, false), [initial]), pin = useRef<Group>(null), joint = useRef<Group>(null), root = useRef<Group>(null), last = useRef('');
    useEffect(() => () => geometry.dispose(), [geometry]);
    const visible = horizonElectricalFit(pose.assembly, lead.id) > 0;
    useFrame(() => { if (!visible)
        return; const actual=livePose.current;const signature = heading.current.pose + '/' + horizonWithdrawal(actual, lead.id); if (last.current === signature)
        return; const r = horizonSensorRoute(lead, heading.current.pose, actual); rewriteCubeSatTube(geometry, r.curve); pin.current?.position.copy(r.end); if (joint.current) {
        joint.current.position.copy(r.start);
        joint.current.rotation.y = heading.current.pose * Math.PI / 180;
    } if (root.current)
        root.current.userData = { length: r.curve.getLength(), nominalLength: 220, start: r.start.toArray(), end: r.end.toArray() }; last.current = signature; }, -.2);
    if (!visible)
        return null;
    const port = { label: lead.id, node: lead.id, at: [0, 0, 0] as P, axis: [0, 1, 0] as P, kind: 'male' as const };
    return <group ref={root} name={lead.id + '-assembly'}><Tag id={lead.id} choose={choose}><mesh geometry={geometry} castShadow><meshStandardMaterial color={selected === lead.id ? '#b78be8' : lead.color} roughness={.52}/></mesh></Tag><Tag id={lead.id + '-joint'} choose={choose}><group name={lead.id + '-joint-contact'} ref={joint} position={initial.start}><mesh position={[0, 0, -.8]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.8, .8, 2, 20]}/><meshStandardMaterial color={selected === lead.id + '-joint' ? '#b78be8' : '#383440'} roughness={.7}/></mesh></group></Tag><Tag id={lead.id + '-pin'} choose={choose}><group name={lead.id + '-pin-contact'} ref={pin} position={initial.end}><PortEnd id={lead.id + '-pin'} selected={selected} port={port}/></group></Tag></group>;
}
function ServoLead({ pose, livePose, selected, choose }: {
    pose: HorizonCircuitPose;livePose:RefObject<HorizonCircuitPose>;
} & Pick) {
    const root=useRef<Group>(null),last=useRef(-1),curves = useMemo(() => ([-1, 0, 1] as const).map(l => horizonServoLead(l, pose)), []), geometries = useMemo(() => curves.map(c => new TubeGeometry(c, 140, .45, 8, false)), [curves]), plugShape = useMemo(() => { const s = rectangular(7.62, 2.54); for (const lane of [-1, 0, 1])
        squareHole(s, lane * 2.54, 0, 1.35); return s; }, []), socketShape = useMemo(() => { const s = rectangular(1.1, 1.1); squareHole(s, 0, 0, .64); return s; }, []);
    const capShape=useMemo(()=>{const s=rectangular(7.62,2.54);for(const lane of[-1,0,1]){const h=new Path();h.absarc(lane*2.54,0,.5,0,Math.PI*2,true);s.holes.push(h);}return s;},[]);
    useEffect(() => () => geometries.forEach(g => g.dispose()), [geometries]);
    useFrame(()=>{if(!root.current)return;const actual=livePose.current,withdrawal=horizonWithdrawal(actual,'horizon-servo-plug');if(last.current===withdrawal)return;const curves=([-1,0,1]as const).map(l=>horizonServoLead(l,actual));curves.forEach((c,i)=>rewriteCubeSatTube(geometries[i],c));root.current.getObjectByName('horizon-servo-plug-contact')?.position.set(...horizonServoPlug(actual));root.current.userData={nominalLength:360,lengths:curves.map(c=>c.getLength())};last.current=withdrawal;},-.2);
    if (horizonElectricalFit(pose.assembly, 'horizon-servo-plug') === 0)
        return null;
    const point = horizonServoPlug(pose);
    return <group ref={root} name="horizon-servo-cord" userData={{ nominalLength: 360, lengths: curves.map(c => c.getLength()) }}>{([-1, 0, 1] as const).map((lane, i) => <Tag key={lane} id={'horizon-servo-lead-' + lane} choose={choose}><mesh geometry={geometries[i]} castShadow><meshStandardMaterial color={selected === 'horizon-servo-lead-' + lane ? '#b78be8' : ['#785d4c', '#c95658', '#d8954f'][i]} roughness={.5}/></mesh></Tag>)}<Tag id="horizon-servo-plug" choose={choose}><group name="horizon-servo-plug-contact" position={point}><mesh position={[0, -8, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow><extrudeGeometry args={[plugShape, plugOptions]}/><meshStandardMaterial color={selected === 'horizon-servo-plug' ? '#b78be8' : '#292f3a'} roughness={.6}/></mesh><mesh name="horizon-servo-plug-cap" position={[0,-1,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[capShape,coverOptions]}/><meshStandardMaterial color={selected==='horizon-servo-plug'?'#b78be8':'#292f3a'} roughness={.6}/></mesh>{[-1,0,1].map(lane=><group key={lane}><mesh name={'horizon-servo-female-'+lane} position={[lane*2.54,-8,0]} rotation={[-Math.PI/2,0,0]}><extrudeGeometry args={[socketShape,{depth:6,bevelEnabled:false}]}/><meshStandardMaterial color={selected==='horizon-servo-plug'?'#b78be8':'#b7a57a'} metalness={.8} roughness={.3}/></mesh><mesh name={'horizon-servo-crimp-'+lane} position={[lane*2.54,-1.5,0]}><cylinderGeometry args={[.4,.4,3,20]}/><meshStandardMaterial color={selected==='horizon-servo-plug'?'#b78be8':'#b7a57a'} metalness={.8} roughness={.3}/></mesh></group>)}</group></Tag></group>;
}
export default function HorizonCircuitModel({ pose, livePose, heading, selected, choose, testFixture=false, usb = false, supply = false, pressed = false, onScan, onSupply }: {
    pose: HorizonCircuitPose;
    livePose:RefObject<HorizonCircuitPose>;
    heading: RefObject<{
        pose: number;
    }>;
    testFixture?:boolean;
    usb?: boolean;
    supply?: boolean;
    pressed?: boolean;
    onScan?: () => void;
    onSupply?: () => void;
} & Pick) {
    const supports = useMemo(() => { const s = new Shape(); s.absarc(0, 0, 2.4, 0, Math.PI * 2); const h = new Path(); h.absarc(0, 0, 1.3, 0, Math.PI * 2, true); s.holes.push(h); return s; }, []), fit = (id: string) => horizonElectricalFit(pose.assembly, id), actor = (id: string, node: ReactNode) => { if(testFixture&&!['horizon-uno-supports','horizon-uno-board','horizon-uno-screws','horizon-servo-source'].includes(id))return null;const t = fit(id), e = t * t * (3 - 2 * t); return t > 0 ? <group name={id + '-fitting'} position={[0, 45 * (1 - e), 0]}>{node}</group> : null; }, box = (id: string, at: P, size: P, color: string, metal = 0) => <Solid {...{ id, at, size, color, metal, selected }}/>, c = (id: string, color: string) => id === selected ? '#b78be8' : color;
    const root=useRef<Group>(null);useFrame(()=>{if(!root.current)return;for(const id of ['horizon-uno-supports','horizon-uno-board','horizon-uno-screws','horizon-mini-board','horizon-divider','horizon-scan-switch','horizon-servo-source']){const actor=root.current.getObjectByName(id+'-fitting');if(actor){const t=horizonElectricalFit(livePose.current.assembly,id);actor.position.y=45*(1-t*t*(3-2*t));}}},-.1);
    const r = horizonBreadHole(7, -1, 4), b = horizonBreadHole(13, -1, 4), center: P = [b[0], 0, L.bread[2]];
    return <group ref={root} name="horizon-circuit-hardware">
 {actor('horizon-uno-supports', <Tag id="horizon-uno-supports" choose={choose}>{horizonUnoMounts.map((p, i) => <mesh key={i} position={[p[0], 0, p[2]]} rotation={[-Math.PI / 2, 0, 0]} castShadow><extrudeGeometry args={[supports, supportOptions]}/><meshStandardMaterial color={c('horizon-uno-supports', '#ded8c9')} roughness={.65}/></mesh>)}</Tag>)}
 {actor('horizon-uno-board', <group name="horizon-uno-board" position={L.uno} scale={50}><Uno selected={selected} select={choose} powered={usb} partPrefix="horizon-" individualHeaders exactContacts exactHeaders flatUsbContacts cpuGlyphs programmingRotations={trackerUnoProgrammingRotations}/></group>)}
 {actor('horizon-uno-screws', <Tag id="horizon-uno-screws" choose={choose}>{horizonUnoMounts.map((p, i) => <group key={i}><mesh position={[p[0], 4.8, p[2]]}><cylinderGeometry args={[1, 1, 6, 20]}/><meshStandardMaterial color={c('horizon-uno-screws', '#d8d3bf')} roughness={.6}/></mesh><mesh position={[p[0], 8.4, p[2]]}><cylinderGeometry args={[2, 2, 1.2, 24]}/><meshStandardMaterial color={c('horizon-uno-screws', '#e4dfd0')} roughness={.6}/></mesh>{box('horizon-uno-screws', [p[0], 9.02, p[2]], [2.2, .04, .35], '#817d78')}</group>)}</Tag>)}
 {actor('horizon-mini-board', <Tag id="horizon-mini-board" choose={choose}><group position={L.bread} scale={50}><Breadboard selected={selected === 'horizon-mini-board'} flatBase cpuGlyphs markStrips={false}/></group>{Array.from({ length: 17 }, (_, i) => <Print key={i} text={String(i + 1)} at={[L.bread[0] + (i - 8) * 2.54, 10.1, L.bread[2] - 16]} size={.95} color="#6b6d7e"/>)}<Print text="A–E" at={[L.bread[0] - 20, 10.1, L.bread[2] - 3]} size={1.1} color="#6b6d7e"/><Print text="F–J" at={[L.bread[0] - 20, 10.1, L.bread[2] + 3]} size={1.1} color="#6b6d7e"/></Tag>)}
 {actor('horizon-divider', <Tag id="horizon-divider" choose={choose}><group position={[r[0], 0, L.bread[2]]}><mesh position={[0, 14, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[1, 1, 5.6, 64]}/><meshStandardMaterial color={c('horizon-divider', '#bca17e')} roughness={.6}/></mesh>{[-2.1, -1, 1, 2.1].map((z, i) => <mesh key={z} position={[0, 14, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.015, 1.015, .45, 64]}/><meshStandardMaterial color={c('horizon-divider', ['#654433', '#32373b', '#d28043', '#baa162'][i])}/></mesh>)}{[-1, 1].map(side => <group key={side}><mesh position={[0,14,side*3.3]} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.32,.32,1.02,32]}/><meshStandardMaterial color={c('horizon-divider','#afb4b4')} metalness={.8} roughness={.3}/></mesh><mesh position={[0,10.25,side*3.81]} castShadow><cylinderGeometry args={[.32,.32,7.5,32]}/><meshStandardMaterial color={c('horizon-divider','#afb4b4')} metalness={.8} roughness={.3}/></mesh><mesh position={[0,14,side*3.81]} castShadow><sphereGeometry args={[.32,24,16]}/><meshStandardMaterial color={c('horizon-divider','#afb4b4')} metalness={.8} roughness={.3}/></mesh></group>)}</group></Tag>)}
 {actor('horizon-scan-switch', <group position={center}><Tag id="horizon-scan-switch" choose={choose}>{box('horizon-scan-switch', [0, 11.75, 0], [6, 3.5, 6], '#303744')}{box('horizon-scan-switch', [0, 13.6, 0], [6.2, .2, 6.2], '#a5b0b9', .7)}</Tag><group name="horizon-scan-cap" userData={{ partId: 'horizon-scan-cap' }} onClick={e => { e.stopPropagation(); choose('horizon-scan-cap'); onScan?.(); }}><mesh name="horizon-scan-cap-solid" position={[0, 14.7 - (pressed ? .8 : 0), 0]}><cylinderGeometry args={[1.7, 1.7, 2, 64]}/><meshStandardMaterial color={c('horizon-scan-cap', '#6c4c9b')} roughness={.5}/></mesh></group>{[-1, 1].map(side => <Tag key={side} id={side < 0 ? 'horizon-scan-upper' : 'horizon-scan-lower'} choose={choose}>{[-1, 1].map(x => <group key={x}>{box(side < 0 ? 'horizon-scan-upper' : 'horizon-scan-lower', [x * 2.54, 9, side * 3.81], [.64, 5, .64], '#b8b6ab', .8)}{box(side < 0 ? 'horizon-scan-upper' : 'horizon-scan-lower', [x * 2.54, 11.5, side * 3.4], [.5, .5, .82], '#b8b6ab', .8)}</group>)}</Tag>)}</group>)}
 {actor('horizon-servo-source', <Source {...{ selected, choose, onToggle: onSupply }} on={supply}/>)}
 <ServoLead {...{ pose, livePose, selected, choose }}/>{!testFixture&&horizonSensorLeads.map(lead => <SensorLead key={lead.id} {...{ lead, pose, livePose, heading, selected, choose }}/>)}{horizonJumpers.filter(w=>!testFixture||w.id==='servo-command'||w.id==='servo-reference').map(wire => <Jumper key={wire.id} {...{ wire, pose, livePose, selected, choose }}/>)}
 </group>;
}
