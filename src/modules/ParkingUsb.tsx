import {memo,useMemo} from 'react';
import {CarUsbPlug} from './BluetoothCarUsbCable';
import {parkingUsbAt,parkingUsbCurve,parkingUsbRadius,parkingUsbSeated,type ParkingUsbPose} from '../data/self-parking-usb';

export default memo(function ParkingUsb({selected,choose,pose=parkingUsbSeated}:{selected:string;choose:(id:string)=>void;pose?:ParkingUsbPose}){
  const curve=useMemo(()=>parkingUsbCurve(pose),[pose.a,pose.b]);
  const cableSelected=selected==='parking-usb';
  return <group name="parking-usb" userData={{partId:'parking-usb'}} onClick={e=>{e.stopPropagation();choose('parking-usb');}}>
    <mesh castShadow><tubeGeometry args={[curve,256,parkingUsbRadius,10,false]}/><meshStandardMaterial color={cableSelected?'#b78be8':'#345f8b'} roughness={.46}/></mesh>
    {(['a','b'] as const).map(end=><group key={end} name={'parking-usb-'+end} position={parkingUsbAt(end,pose[end])} userData={{partId:'parking-usb-'+end}} onClick={e=>{e.stopPropagation();choose('parking-usb-'+end);}}>
      <group scale={50}><CarUsbPlug type={end==='a'?'A':'B'} selected={cableSelected||selected==='parking-usb-'+end} exact contactFaces mouldedBoot/></group>
    </group>)}
  </group>;
});
