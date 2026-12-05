import {useRef,useEffect,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import {parkingFitContacts,parkingFitSeated,parkingFitContactClosed,parkingFitAdvance,type ParkingFitPractice} from '../data/self-parking-fit-practice';
import {parkingInsertionCurve} from '../data/self-parking-insertion';

export function ParkingFitAnimator({state,update}:{state:ParkingFitPractice;update:(state:ParkingFitPractice)=>void}){
  const travel=useRef(0),previous=useRef(''),reduced=useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useFrame((_,dt)=>{
    const key=state.active+':'+state.contact+':'+state.target;if(key!==previous.current){travel.current=0;previous.current=key;}
    if(document.hidden||!state.active||state.withdrawal===state.target)return;
    if(reduced.current){update({...state,withdrawal:state.target});return;}
    travel.current+=Math.min(.05,dt)*6;
    const step=Math.floor(travel.current*10)/10;if(step<.1)return;travel.current-=step;
    update(parkingFitAdvance(state,step));
  },-.9);return null;
}
export default function ParkingFittingPanel({state,update,begin,frame,disabled=false}:{state:ParkingFitPractice;update:(state:ParkingFitPractice)=>void;begin:()=>void;frame:(contact:number)=>void;disabled?:boolean}){
  const [preparedFor,prepared]=useState<number|null>(null);
  useEffect(()=>{
    if(!state.active)return;
    let next=1,cancelled=false,timer:ReturnType<typeof setTimeout>;
    const item=parkingFitContacts[state.contact],warm=()=>{
      if(cancelled)return;
      const value=next/10;parkingInsertionCurve(item.lead,{from:item.end?0:value,to:item.end?value:0});next++;
      if(next<=60)timer=setTimeout(warm,0);else prepared(state.contact);
    };
    timer=setTimeout(warm,0);return()=>{cancelled=true;clearTimeout(timer);};
  },[state.active,state.contact]);
  const item=parkingFitContacts[state.contact],busy=state.withdrawal!==state.target,seated=parkingFitSeated(state),closed=parkingFitContactClosed(state);
  const move=(contact:number)=>{update({...state,contact});frame(contact);};
  return <section className="parking-fitting" aria-labelledby="parking-fitting-title">
    <div className="parking-fitting-heading"><div><span>PREPARED KIT · WIRING PRACTICE</span><h2 id="parking-fitting-title">See how each plug fits</h2></div><b>{state.contact+1} / {parkingFitContacts.length}</b></div>
    <p>Practise the 54 removable connections, one at a time. The mechanical kit and soldered pigtails are prepared; solder joints stay fixed. Both sources stay off during fitting.</p>
    {!state.active?<button disabled={disabled} onClick={begin}>Start connector fitting</button>:<>
      <label>Choose a connection<select aria-label="Fitting contact" value={state.contact} disabled={!seated||busy} onChange={e=>move(Number(e.target.value))}>{parkingFitContacts.map((p,i)=><option key={p.id} value={i}>{String(i+1).padStart(2,'0')}. {p.port.label}</option>)}</select></label>
      <div className="parking-fitting-card"><span>{item.port.kind==='male-jumper'?'Male jumper into socket':'Female jumper onto header pin'}</span><h3>{item.port.label}</h3><p>{item.lead.why}</p><dl><div><dt>Other end</dt><dd>{item.lead.ends[item.end?0:1].label}</dd></div><div><dt>Visible travel</dt><dd><output aria-label="Connector withdrawal">{state.withdrawal.toFixed(1)} mm</output></dd></div></dl></div>
      <ol><li>Hold the plastic housing. Keep the pin and socket aligned.</li><li>Use Withdraw to see the metal contact separate. The cable bends near this plug.</li><li>Fit it straight back to its stop, then inspect the next connection.</li></ol>
      <p className="parking-fitting-status" role="status">{busy?'Moving the actual plug…':seated?'Fully seated · fitting check passed':closed?'Metal contact overlaps · continue fitting to the stop':'Contact open · finish fitting before powering the kit'}</p>
      {preparedFor!==state.contact&&<p className="parking-fitting-preparing" role="status">Preparing this connection…</p>}
      <div className="parking-actions"><button disabled={busy||!seated||preparedFor!==state.contact} onClick={()=>update({...state,target:6})}>Withdraw connector</button><button disabled={busy||seated||preparedFor!==state.contact} onClick={()=>update({...state,target:0})}>Fit connector</button><button disabled={busy} onClick={()=>frame(state.contact)}>Frame fitting contact</button></div>
      <div className="parking-fitting-navigation"><button disabled={!seated||busy||state.contact===0} onClick={()=>move(state.contact-1)}>Previous contact</button><button disabled={!seated||busy||state.contact===parkingFitContacts.length-1} onClick={()=>move(state.contact+1)}>Next contact</button><button disabled={!seated||busy} onClick={()=>update({...state,active:false})}>Finish fitting practice</button></div>
      <small>The classroom bench interlock holds power off until the plug is fully seated and you finish practice. Real disconnected wiring can behave unpredictably; this interlock is a lesson rule, not a safeguard built into the physical driver.</small>
    </>}
  </section>;
}
