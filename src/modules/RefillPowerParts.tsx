import {useMemo} from 'react';
import Power from './TapPowerParts';
import {refillPowerPlacement as placement,refillPowerCord} from '../data/tank-refill-power';
export default function RefillPowerParts({selected,choose,withdrawal}:{selected:string;choose:(id:string)=>void;withdrawal:number}){const cordCurve=useMemo(()=>refillPowerCord(withdrawal),[withdrawal]);return <Power {...{selected,choose,withdrawal,placement,cordCurve}} partPrefix="refill-"/>;}
