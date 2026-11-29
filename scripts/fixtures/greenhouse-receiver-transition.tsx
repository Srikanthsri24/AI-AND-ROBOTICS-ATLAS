import {createRoot} from 'react-dom/client';
import Lesson from '../../src/modules/GreenhouseLessonWorkspace';
import {greenhouseLessonInitial,type GreenhouseLessonInput} from '../../src/data/greenhouse-lesson';
import {greenhouseWiringPose} from '../../src/data/greenhouse-wiring-workflow';
import {greenhouseFluidInitial,greenhouseFluidAdvance} from '../../src/data/greenhouse-fluid';
// Prepare real retained water through the same fluid kernel. This preview
// neither earns a flow measurement nor silently substitutes a dry cup.
const kit=greenhouseWiringPose(37);kit.fittings.soil.plug=0;
const fluid=greenhouseFluidAdvance(greenhouseFluidAdvance(greenhouseFluidInitial(120,'catch'),{powered:true},15000),{powered:false},500),initial=greenhouseLessonInitial(0);
const state={...initial,working:{...initial.working,operation:{...initial.working.operation,fluid},telemetry:{...initial.working.telemetry,clockMs:fluid.clockMs}}};
const input:GreenhouseLessonInput={...kit,shieldSeated:true,usbOn:false,loadOn:false,host:{address:'192.168.4.10',mask:'255.255.255.0'},pageOpen:false,soilAdc:690,temperatureAdc:153,soilSignal:'model',serviceOpening:1};
createRoot(document.getElementById('root')!).render(<main style={{maxWidth:1500,margin:'auto',padding:20}}><p style={{fontFamily:'system-ui'}}>Private shared carrying lesson · prepared collected water · both sources OFF · no flow measurement earned.</p><Lesson initialLesson={state} initialInput={input} developerPreview/></main>);
