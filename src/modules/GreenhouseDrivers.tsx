import Driver from'./CraneDriverParts';
import{greenhouseDriverPrefix,type GreenhouseDriverChannel}from'../data/greenhouse-drivers';
/** Same purchased board, separate physical instance/IDs and supply/command
 * indicators. Wiring/source validity is supplied by the operating session. */
export default function GreenhouseDriver({channel,selected,choose,power=false,signal=false,outputPress}:{channel:GreenhouseDriverChannel;selected:string;choose:(id:string)=>void;power?:boolean;signal?:boolean;outputPress?:Readonly<Record<'positive'|'negative',number>>}){return <Driver {...{selected,choose}} partPrefix={greenhouseDriverPrefix(channel)} highlightColor="#c4a2ff" powerLed={power} signalLed={signal} outputPress={outputPress}/>;}
