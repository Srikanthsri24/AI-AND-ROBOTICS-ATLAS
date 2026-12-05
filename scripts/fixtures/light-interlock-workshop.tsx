import {createRoot} from 'react-dom/client';
import {useThree,useFrame} from '@react-three/fiber';
import Workshop from '../../src/modules/LightInterlockWorkshop';
function Probe(){const s=useThree();useFrame(()=>Object.assign(window,{__interlockWorkshop:s}));return null;}
createRoot(document.getElementById('root')!).render(<div style={{maxWidth:1400,margin:'auto',padding:20}}><Workshop demo={new URLSearchParams(location.search).has('demo')}><Probe/></Workshop></div>);
