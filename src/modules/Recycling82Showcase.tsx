import { useState } from 'react';
import Study from './Recycling82MechanicalStudy';
export default function Recycling82Showcase() {
  const [run, setRun] = useState(0);
  return <Study key={run} embedded guidedDemo onDemoReset={() => setRun(value => value + 1)} />;
}
