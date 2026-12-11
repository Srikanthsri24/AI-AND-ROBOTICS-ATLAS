type Part = { label: string; description: string };
export default function Recycling82PartDetails({ part, canFocus, onFocus, onClear }: { part?: Part; canFocus: boolean; onFocus: () => void; onClear: () => void }) {
  if (!part) return null;
  return <article className="rv82-part-details" aria-label="Selected component explanation">
    <span>SELECTED COMPONENT</span><h2>{part.label}</h2><p>{part.description}</p>
    <nav><button disabled={!canFocus} onClick={onFocus}>Zoom to this part</button><button onClick={onClear}>Back to full model</button></nav>
  </article>;
}
