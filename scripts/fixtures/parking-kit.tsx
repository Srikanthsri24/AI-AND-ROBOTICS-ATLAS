import {createRoot} from 'react-dom/client';import {useState} from 'react';import Kit from '../../src/modules/ParkingGuidePartView';
const params=new URLSearchParams(location.search);
function Fixture(){const[index,setIndex]=useState(Number(params.get('part')??0));(window as any).__setParkingKitIndex=setIndex;return <Kit index={index} capture={params.get('capture')!=='0'} initialCalibration={params.get('calibration')==='1'} initialHarness={params.get('harness')==='1'}/>;}
createRoot(document.getElementById('root')!).render(<Fixture/>);
