import{useMemo}from'react';import{Shape}from'three';import{Text}from'@react-three/drei';
import type{BlePadSession}from'./BlePadRuntimeMonitor';import{blePadGameTargets}from'../data/ble-pad-program';
const font=new URL('./fonts/NotoSans-Regular.ttf',document.baseURI).href;
export const blePadScreenPoint=(x:number,y:number,depth=.18):[number,number,number]=>[(x-50)*1.02,(50-y)*.30-1,depth];
/** Screen pixels belong to the computer's selectable display owner. Both the
 * enlarged accessible exercise and this retained 3D display use one session. */
export default function BlePadHostDisplay({session}:{session?:BlePadSession}){
 const star=useMemo(()=>{const s=new Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?1.15:2.6;if(i)s.lineTo(Math.cos(a)*r,Math.sin(a)*r);else s.moveTo(Math.cos(a)*r,Math.sin(a)*r);}s.closePath();return s;},[]),game=session?.game,target=blePadGameTargets[game?.target??0],connected=!!session?.runtime.hostConnected,ready=!!session?.program.loaded,status=!session?.runtime.powered?'USB OUTPUT OFF / DISCONNECTED':session.program.uploading?'UPLOADING SKETCH':!ready?'UPLOAD THE SUPPLIED SKETCH':!connected?'CONNECT SIMULATED BLE HOST':session.runtime.controller.needsNeutral?'RELEASE ALL BUTTONS':'ARROWS · MOVE     A · COLLECT     B · HOME';
 return<group name="bp-host-display" position={[0,36,-60.12]} userData={{renderedGame:game?{...game}:null,connected,status}}>
 <mesh position={[0,-1,0]}><planeGeometry args={[108,33]}/><meshBasicMaterial color="#312a50" toneMapped={false}/></mesh>
 <Text font={font} raycast={()=>{}} position={[-52,20,.1]} anchorX="left" fontSize={3.3} color="#f4edff">ATLAS · GAMEPAD</Text>
 <Text font={font} raycast={()=>{}} position={[52,20,.1]} anchorX="right" fontSize={3} color="#eddcff">{`SCORE ${game?.score??0}`}</Text>
 {ready&&game?<><mesh name="bp-host-target" position={blePadScreenPoint(target[0],target[1],.10)}><shapeGeometry args={[star]}/><meshBasicMaterial color="#ffd47a" toneMapped={false}/></mesh><mesh name="bp-host-player" position={blePadScreenPoint(game.x,game.y)}><circleGeometry args={[1.8,32]}/><meshBasicMaterial color={game.flash>0?'#ffffff':'#78e3cf'} toneMapped={false}/></mesh></>:<Text font={font} raycast={()=>{}} position={[0,-1,.1]} fontSize={4.2} color="#e4d4ff">{session?.program.uploading?`${Math.floor(session.program.elapsed/30)}%`:'USB · ARDUINO C++'}</Text>}
 <Text font={font} raycast={()=>{}} position={[0,-22,.1]} fontSize={2.35} color={connected?'#c4f5e7':'#dfd0ee'} maxWidth={108} textAlign="center">{status}</Text>
 </group>;
}
