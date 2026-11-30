import Plug from './TapStemmaPlug';
import {refillDriverPlugOffset} from '../data/tank-refill-driver-plug';
export default function RefillDriverPlug({selected,choose,phase}:{selected:string;choose:(id:string)=>void;phase:number}){return <group position={[...refillDriverPlugOffset]}><Plug {...{selected,choose,phase}} partPrefix="refill-"/></group>;}
