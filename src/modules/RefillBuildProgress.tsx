import {useEffect,useRef} from 'react';
import {refillFoundationSteps as steps} from '../data/tank-refill-assembly';
const chapters=[
 ['base','Prepare the workbench','Give the empty tanks and the dry electronics a stable place to stand.'],
 ['refill-uno-mount-1-spacer','Mount the electronics','Support the Uno and motor driver without trapping their wiring.'],
 ['pump-stand','Fit the pump','Secure the pump before adding tubes or electrical connections.'],
 ['source-socket-support','Position the sensors','Place the reserve, start and stop sensors at their three water marks.'],
 ['source-tube-guide','Route the water','Keep the intake submerged and leave an air gap at the receiving tank.'],
 ['sensor-distribution','Connect the sensor circuit','Give each sensor power, ground and its own input on the Uno.'],
 ['motor-positive-lug','Connect the motor circuit','Keep motor power separate, add the control reference and check each retained contact.'],
 ['usb-platform','Connect the computer','Fit USB host-first. The Uno powers up only when both ends are seated.'],
].map(([id,title,goal])=>({start:steps.findIndex(s=>s.id===id),title,goal}));
export default function RefillBuildProgress({actor,cursor}:{actor:number;cursor:number}){
 const panel=useRef<HTMLElement>(null);useEffect(()=>{if(window.matchMedia('(max-width:850px)').matches)panel.current?.scrollIntoView({block:'start',behavior:'auto'});},[actor]);
 const finished=cursor===steps.length,index=chapters.reduce((last,c,i)=>actor>=c.start?i:last,0),chapter=chapters[index],end=chapters[index+1]?.start??steps.length,total=end-chapter.start,fitted=Math.min(total,Math.max(0,Math.floor(cursor)-chapter.start));
 return <section ref={panel} className="refill-build-map" aria-label="Assembly chapters"><div className="refill-chapter-kicker">{finished?'Build complete':'Chapter '+(index+1)+' of '+chapters.length}</div><h3>{finished?'Ready to test the refill':chapter.title}</h3><p>{finished?'Return to the finished workbench, prepare a low-level fill and connect the supplies to test your circuit.':chapter.goal}</p><progress aria-label="Current chapter progress" value={fitted} max={total}/><div className="refill-chapter-count">{fitted} of {total} actions complete in this chapter</div><details><summary>See the eight chapters</summary><ol>{chapters.map((c,i)=>{const next=chapters[i+1]?.start??steps.length,done=cursor>=next;return <li key={c.start} aria-current={!finished&&i===index?'step':undefined} data-complete={done}><span aria-hidden="true">{done?'✓':i+1}</span><div>{c.title}<small>{next-c.start} actions{done?' · complete':''}</small></div></li>;})}</ol></details></section>;
}
