import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import Wiring from '../../src/modules/GreenhouseWiringWorkspace';
import Lesson from '../../src/modules/GreenhouseLessonWorkspace';
import {greenhouseWiringHandoff} from '../../src/data/greenhouse-wiring-handoff';
function Preview(){const[entry,setEntry]=useState<ReturnType<typeof greenhouseWiringHandoff>|null>(null);return <main style={{maxWidth:1500,margin:'auto',padding:20}}><p>Private shared-bench handoff preview. Enclosure and mechanical installation are prepared; commissioning measurements and programs are not earned.</p>{entry?<Lesson initialLesson={entry.lesson} initialInput={entry.input} developerPreview/>:<Wiring onComplete={value=>setEntry(greenhouseWiringHandoff(value))}/>}</main>;}
createRoot(document.getElementById('root')!).render(<Preview/>);
