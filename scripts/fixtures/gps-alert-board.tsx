import {Suspense,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas} from '@react-three/fiber';
import {OrbitControls} from '@react-three/drei';
import Board from '../../src/modules/GpsAlertBoard';
import {gpsBoardParts} from '../../src/data/gps-alert-parts';
function Preview(){const[selected,choose]=useState(''),[fix,setFix]=useState(false);const part=gpsBoardParts.find(p=>p.id===selected);return <main><h1>GPS UART board · private model review</h1><p>Legacy manufacturer layout. Estimated component heights. Not yet a released workshop.</p><button onClick={()=>setFix(v=>!v)}>FIX indicator {fix?'on':'off'}</button><p data-testid="selected">{selected||'Click an actual component'}</p><section><Canvas camera={{position:[.32,.4,.45],fov:36,near:.001,far:10}} dpr={1}><color attach="background" args={['#ede7f5']}/><ambientLight intensity={1.5}/><directionalLight position={[2,4,3]} intensity={3}/><Suspense fallback={null}><group scale={.01}><Board {...{selected,choose,fix}} powered/></group></Suspense><OrbitControls makeDefault target={[0,.015,0]}/></Canvas></section><article aria-live="polite"><h2>{part?.label??'Inspect an actual part'}</h2><p>{part?.description}</p><p>{part?.connection}</p></article></main>}
createRoot(document.getElementById('root')!).render(<Preview/>);
