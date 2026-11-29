import {createRoot} from 'react-dom/client';
import Workspace from '../../src/modules/GreenhouseLessonWorkspace';
import {greenhouseLessonInitial,type GreenhouseLessonInput} from '../../src/data/greenhouse-lesson';
import {greenhouseWiringPose} from '../../src/data/greenhouse-wiring-workflow';
const pose=greenhouseWiringPose(37);pose.fittings.soil.plug=0;
const input:GreenhouseLessonInput={fittings:pose.fittings,usb:pose.usb,network:pose.network,shieldSeated:true,usbOn:false,loadOn:false,host:{address:'192.168.4.10',mask:'255.255.255.0'},pageOpen:false,soilAdc:570,temperatureAdc:164,serviceOpening:1};
createRoot(document.getElementById('root')!).render(<main style={{maxWidth:1450,margin:'auto',padding:20,fontFamily:'system-ui',color:'#40334e'}}><Workspace initialLesson={greenhouseLessonInitial(120)} initialInput={input} developerPreview/></main>);
