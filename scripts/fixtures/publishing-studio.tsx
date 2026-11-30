import{useState}from'react';
import{createRoot}from'react-dom/client';
import Studio from'../../src/modules/PublishingStudio';
function Preview(){const[open,setOpen]=useState(true);return <><button onClick={()=>setOpen(v=>!v)}>{open?'Leave workshop preview':'Return to workshop preview'}</button>{open&&<Studio/>}</>}
createRoot(document.getElementById('root')!).render(<Preview/>);
