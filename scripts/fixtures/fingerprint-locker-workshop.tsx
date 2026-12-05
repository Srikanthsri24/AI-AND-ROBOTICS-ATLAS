import {createRoot} from 'react-dom/client';
import Workshop from '../../src/modules/FingerprintLockerWorkshop';
createRoot(document.getElementById('root')!).render(<main style={{maxWidth:1440,margin:'auto',padding:20,fontFamily:'system-ui'}}><Workshop debug/></main>);
