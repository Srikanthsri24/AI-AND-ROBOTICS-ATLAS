import{createRoot}from'react-dom/client';import Workshop from'../../src/modules/DetectionBenchWorkshop';
createRoot(document.getElementById('root')!).render(<Workshop developerPreview finishedDemo={new URLSearchParams(location.search).has('prepared')}/>);
