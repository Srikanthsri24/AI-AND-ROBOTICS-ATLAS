import { createRoot } from 'react-dom/client';
import View from '../../src/modules/Recycling82GuidePartView';
const value = Number(new URLSearchParams(location.search).get('index'));
const index = Number.isInteger(value) && value >= 0 && value <= 9 ? value : 0;
createRoot(document.getElementById('root')!).render(<main style={{ maxWidth: 1100, margin: '30px auto', padding: 20 }}><View index={index} /></main>);
