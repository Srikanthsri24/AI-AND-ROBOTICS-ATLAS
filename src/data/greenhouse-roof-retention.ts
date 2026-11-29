export const greenhouseRoofRetainers=[{id:'greenhouse-roof-retainer-left',x:70,label:'Left roof retaining clip'},{id:'greenhouse-roof-retainer-right',x:180,label:'Right roof retaining clip'}] as const;
export const greenhouseRoofRetainerParts=greenhouseRoofRetainers.map(r=>({id:r.id,label:r.label,description:'This authored U-section clip slides over the rear upper rail and clear roof. The upper lip retains the roof vertically, the lower lip bears beneath the rail, and the web remains outside. Its matching rear-panel clearance notch keeps the lower lip from passing through solid sheet. Slide by the outer web with both sources OFF.'}));
export function greenhouseRoofRetainerOffset(fit:number){if(!Number.isFinite(fit)||fit<0||fit>1)throw new RangeError('Invalid roof retaining clip fit');return -30*(1-fit);}
/** World z/y section. A continuous 1 mm folded section retains the nominal
 * 8 mm upper rail plus 1.5 mm roof; this is an authored teaching part. */
export const greenhouseRoofRetainerSection=Object.freeze([[-92,241],[-82.5,241],[-82.5,242],[-91,242],[-91,251.5],[-82.5,251.5],[-82.5,252.5],[-92,252.5]] as const);
/** Back sheet is 194 × 219 mm, centred at (125,132.5). The two 14 × 6 mm
 * open-edge notches leave 1 mm lateral clearance around each 12 mm clip. */
export const greenhouseRearPanelOutline=Object.freeze([[-97,-109.5],[97,-109.5],[97,109.5],[62,109.5],[62,103.5],[48,103.5],[48,109.5],[-48,109.5],[-48,103.5],[-62,103.5],[-62,109.5],[-97,109.5]] as const);
