import{createRoot}from'react-dom/client';import Bench from'../../src/modules/BalanceFittingBench';import '../../src/styles/app.css';
createRoot(document.getElementById('root')!).render(<Bench onState={state=>Object.assign(window,{__balanceFittingState:state})} onReady={api=>Object.assign(window,{__balanceFittingApi:api})}/>);
