import { useEffect, useState } from 'react';
const files=['recycling_sorter.ino','R82Control.h','R82Calibration.h','README.txt'] as const;
const base=import.meta.env.BASE_URL+'project-files/';
export default function Recycling82FirmwarePanel(){
  const[open,setOpen]=useState(false),[file,setFile]=useState<typeof files[number]>(files[0]),[source,setSource]=useState(''),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
  useEffect(()=>{
    if(!open)return;
    const abort=new AbortController();setSource('');setError('');
    fetch(base+'recycling_sorter/'+file,{signal:abort.signal})
      .then(async response=>{if(!response.ok)throw Error('File unavailable');const text=await response.text();const prefix=file==='README.txt'?'VISIONARIESAI':file.endsWith('.h')?'#pragma once':'#include';if(!text.startsWith(prefix))throw Error('Unexpected file response');return text;})
      .then(setSource).catch(e=>{if(e.name!=='AbortError')setError('This local source file could not be loaded. Retry or download the complete source folder.');});
    return()=>abort.abort();
  },[open,file,attempt]);
  return <details className="rv82-firmware" onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>Arduino C++ · instructions and source</summary>
    <p>Build the real program from the same transaction and calibration rules used by this model. The browser teaching upload runs locally and does not flash a board.</p>
    <a className="rv82-download" href={base+'recycling_sorter.zip'} download>Download complete Arduino folder</a>
    <ol className="rv82-program-steps">
      <li><strong>Open all three source files together.</strong> Extract the ZIP. Open <code>recycling_sorter.ino</code> inside its folder; keep both <code>.h</code> files beside it.</li>
      <li><strong>Select the language, board and libraries.</strong> Use Arduino C++, Arduino Uno R3 and the connected USB port. Install Servo by Arduino and Adafruit APDS9960 Library with its BusIO dependency.</li>
      <li><strong>Verify and upload with motor power off.</strong> Check the named wires and separate positive supplies, then use Arduino IDE’s Verify and Upload. The Atlas progress display is a teaching sequence.</li>
      <li><strong>Set neutral and inspect the actual mechanisms.</strong> Test unloaded horns at the sketch’s 65° neutral, then fit the gate closed and trough centred with power off. The physical Uno estimates its sent angles; it has no external shaft feedback.</li>
      <li><strong>Teach the real sensor.</strong> At 115200 baud, record <code>b</code> black, <code>w</code> white, <code>B</code> blue and <code>G</code> green. Use real fresh readings under the fixed lamp. Browser relative RGB values are not physical register counts.</li>
      <li><strong>Arm, insert and confirm.</strong> After manual wiring, motor-source and coupling checks, send <code>a</code>, then <code>s</code> and insert one new sample. A selected exit must block and clear before a point. Unknown tags return without points.</li>
      <li><strong>Learn the failure cases.</strong> Stop with <code>x</code>. Inspect and empty the rig before fault reset <code>r</code> and manual home <code>h</code>. A real power cycle clears RAM references and counters; recalibrate before reuse.</li>
    </ol>
    <p className="rv82-note">This recognises taught colour bands on miniature samples. It does not identify arbitrary materials. Real INPUT_PULLUP wiring cannot diagnose every open receiver lead; the model’s contact and coupling checks provide extra teaching visibility.</p>
    {open&&<><label>Read a source file<select aria-label="Read a source file" value={file} onChange={e=>setFile(e.target.value as typeof file)}>{files.map(name=><option key={name}>{name}</option>)}</select></label>
      {error?<p role="alert">{error} <button onClick={()=>setAttempt(n=>n+1)}>Retry source</button></p>:<pre role="region" tabIndex={0} aria-label={'Source: '+file}>{source||'Loading local source…'}</pre>}
      <a href={base+'recycling_sorter/'+file} download>Download {file}</a>
    </>}
  </details>;
}
