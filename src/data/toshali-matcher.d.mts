export type ReferenceCraft = { id:string; examples:string[] };
export type PhraseResult = { craftId:string|null; reason:'match'|'ambiguous'|'unfamiliar'; ranks:{id:string;score:number;example:string}[] };
export const minimumSimilarity: number;
export const minimumLead: number;
export function classifyPhrase(phrase:string, crafts:ReferenceCraft[]):PhraseResult;

export type PhraseExplanation = {
  inputTokens:string[];
  ignoredWords:string[];
  duplicatesRemoved:number;
  comparisons:{id:string;score:number;comparison:null|{
    example:string;exampleTokens:string[];sharedTokens:string[];numerator:number;denominator:number;
  }}[];
  decision:{topScore:number;runnerUpScore:number;lead:number;similarityThreshold:number;leadThreshold:number;passesSimilarity:boolean;passesLead:boolean};
  result:PhraseResult;
};
export function explainPhrase(phrase:string,crafts:ReferenceCraft[]):PhraseExplanation;
