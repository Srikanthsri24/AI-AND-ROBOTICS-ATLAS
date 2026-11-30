import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import Rig from '../../src/modules/GestureRoverRigPreview';
function Harness(){const[open,setOpen]=useState(true);return <><nav aria-label="Private lifecycle harness"><button onClick={()=>setOpen(v=>!v)}>{open?'Leave workshop':'Reopen workshop'}</button></nav>{open?<Rig/>:<p>Workshop unmounted.</p>}</>;}
createRoot(document.getElementById('root')!).render(<Harness/>);
