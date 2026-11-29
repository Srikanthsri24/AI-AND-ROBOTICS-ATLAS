/** Authored teaching profile, not a sensor specification, soil chemistry or
 * volumetric-water-content estimator. These endpoints stay independent of the
 * learner's calibration notebook and loaded controller references. */
export const greenhouseExampleSoilProfile=Object.freeze({dryAdc:690,wateredAdc:340,retainedWaterMl:60,responseMs:5000});
export type GreenhouseSoilObservation={clockMs:number;filteredAdc:number};
export function greenhouseSoilTarget(potMl:number){if(!Number.isFinite(potMl)||potMl<0)throw new RangeError('Invalid retained soil water');const p=greenhouseExampleSoilProfile;return p.dryAdc+(p.wateredAdc-p.dryAdc)*Math.min(1,potMl/p.retainedWaterMl);}
export const greenhouseSoilObservationInitial=(potMl=0):GreenhouseSoilObservation=>({clockMs:0,filteredAdc:greenhouseSoilTarget(potMl)});
const retention=Math.exp(-1/greenhouseExampleSoilProfile.responseMs);
export function greenhouseSoilObservationTick(s:GreenhouseSoilObservation,potMl:number):GreenhouseSoilObservation{const target=greenhouseSoilTarget(potMl);return{clockMs:s.clockMs+1,filteredAdc:target+(s.filteredAdc-target)*retention};}
export function greenhouseSoilObservedAdc(s:GreenhouseSoilObservation){return Math.round(s.filteredAdc);}
