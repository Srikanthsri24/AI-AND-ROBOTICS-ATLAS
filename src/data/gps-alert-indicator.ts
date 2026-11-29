/** UART carrier FIX status: frequent pulses before fix; one pulse per 15 s after fix.
 * The 200 ms visible pulse width is an authored teaching animation, not a timing specification.
 */
export function gpsFixIndicator(powered:boolean,fix:boolean,clockMs:number){if(!Number.isFinite(clockMs)||clockMs<0)throw new RangeError('Invalid GPS indicator clock');return powered&&clockMs%(fix?15000:1000)<200;}
