import{memo}from'react';
import{explainPhrase}from'../data/toshali-matcher.mjs';
import exhibit from'../data/toshali-exhibit.json';
const percent=(value:number)=>(value*100).toFixed(2)+'%';
function ToshaliMatchExplanation({phrase}:{phrase:string}){
 const trace=explainPhrase(phrase,exhibit.crafts),d=trace.decision;
 return <section className="tb-explanation" aria-label="Why this result">
 <h3>Why did the guide give this result?</h3>
 <ol className="tb-reason-steps">
 <li><strong>Keep the useful words.</strong><p>Normalize the text, ignore punctuation and common request words, then count each remaining word once. Latin accents are simplified; Odia letter marks are preserved.</p>
 <div className="tb-token-list" aria-label="Words used">{trace.inputTokens.length?trace.inputTokens.map(token=><span dir="auto" key={token}>{token}</span>):<span>No useful words remain</span>}</div>
 {trace.ignoredWords.length>0&&<p>Ignored request words: <span dir="auto">{trace.ignoredWords.join(', ')}</span>.</p>}
 {trace.duplicatesRemoved>0&&<p>{trace.duplicatesRemoved} repeated {trace.duplicatesRemoved===1?'word was':'words were'} counted only once.</p>}</li>
 <li><strong>Compare with the best example for each craft.</strong><p>Score = twice the shared-word count ÷ the total words in the request and example. Each craft keeps its highest-scoring example.</p>
 <div className="tb-comparisons">{trace.comparisons.map(row=><div className="tb-comparison" key={row.id}>
 <h4>{exhibit.crafts.find(c=>c.id===row.id)!.title} <span>{percent(row.score)}</span></h4>
 {row.comparison?<><p>Example: <q dir="auto">{row.comparison.example}</q></p><p>Words in example: <span dir="auto">{row.comparison.exampleTokens.join(', ')}</span>.</p><p>Shared words: <strong dir="auto">{row.comparison.sharedTokens.join(', ')}</strong>.</p><p className="tb-formula">{row.comparison.numerator} ÷ {row.comparison.denominator} = {percent(row.score)}</p></>:<p>No example shares a useful word with this request. Score: 0%.</p>}
 </div>)}</div></li>
 <li><strong>Check both rules.</strong><div className="tb-decision">
 <p data-rule="similarity" data-passed={d.passesSimilarity}><strong>{d.passesSimilarity?'Pass':'Retry'}</strong> · Best score {percent(d.topScore)}; at least 50% is required.</p>
 <p data-rule="lead" data-passed={d.passesLead}><strong>{d.passesLead?'Pass':'Retry'}</strong> · Lead over second place: {percent(d.topScore)} − {percent(d.runnerUpScore)} = {(d.lead*100).toFixed(2)} percentage points; at least 20 are required.</p>
 </div><p>{trace.result.reason==='match'?'Both rules pass, so the guide opens the matching craft card.':trace.result.reason==='ambiguous'?'The top score passes, but the lead is too small. Ask for one craft name instead of choosing between close matches.':'The best example does not reach the cutoff. Ask the visitor to use a craft phrase from the exhibit.'}</p><small>Displayed percentages are rounded. The decision uses exact word-count fractions, so an exact 20-point lead passes. This is word overlap, not confidence or a probability.</small></li>
 </ol><details className="tb-rule-limits"><summary>What this simple rule cannot understand</summary><p>It matches words, not the visitor’s intent. For example, “not pattachitra” still shares the craft name and produces a match. Spelling mistakes or new wording may need a retry. The photographs are reference cards, not images being classified.</p><p>Use this exhibit to explain a transparent baseline rule, then discuss what a richer language system would need to handle.</p></details></section>;
}

export default memo(ToshaliMatchExplanation);
