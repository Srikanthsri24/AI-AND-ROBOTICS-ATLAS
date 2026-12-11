import { recycling82GuidedBuild } from './recycling82-guide-content';
export const recycling82GuideReferences = [
  { id: 'uno', part: 'rv82-uno-pcb', label: 'Uno R3 with insulated supports and actual socket contacts' },
  { id: 'reader', part: 'rv82-color-pcb', label: 'APDS9960 Rev B board, fitted header and bored mounting hardware' },
  { id: 'lamp', part: 'rv82-white-led-body', label: 'Separate white LED package and formed 220 Ω series resistor' },
  { id: 'optics', part: 'rv82-intake-receiver-case', label: 'Eight prepared optical units with permanent pigtails and separate headers' },
  { id: 'servos', part: 'rv82-hold-servo-case', label: 'Two prepared servo drives with gears, mounts, couplings and adapters' },
  { id: 'structure', part: 'rv82-gate-panel', label: 'Miniature chamber, hold floor, rotating trough, three exit paths and samples' },
  { id: 'supply', part: 'rv82-source-case', label: 'Independent 5V source and separate motor positive/return distribution' },
  { id: 'wiring', part: 'rv82-bb-shell', label: 'Mini breadboard, 42 distinct removable leads and insulating cable carriers' },
  { id: 'usb', part: 'rv82-usb-computer', label: 'Programming computer and prepared 500 mm USB-A/B cable' },
] as const;
export type R82GuideMode = typeof recycling82GuideReferences[number]['id'] | 'cover';
export function recycling82GuideKeep(mode: R82GuideMode, id: string) {
  switch (mode) {
    case 'cover': return !!id && !id.startsWith('rv82-obstruction-');
    case 'uno': return id.startsWith('rv82-uno-') || /^rv82-controller-(pad|post|screw)-/.test(id);
    case 'reader': return id.startsWith('rv82-color-') && !id.startsWith('rv82-color-wire-');
    case 'lamp': return id.startsWith('rv82-white-led-') || id.startsWith('rv82-lamp-resistor-');
    case 'optics': return /^rv82-(intake|exit-[012])-(emitter|receiver)-/.test(id);
    case 'servos': return id.startsWith('rv82-hold-') || (/^rv82-swivel-(?!floor$|wall-|mount-post-)/.test(id));
    case 'structure': return /^rv82-(base$|tower-|upper-rail-|chamber-|front-frame$|clear-window$|gate-panel$|hinge-|deck-post-|support-deck$|turntable|web-|swivel-(floor|wall-|mount-post-)|branch-|bin-|sample-|controller-wing$|programming-wing$|cable-rear-extension$)/.test(id);
    case 'supply': return /^rv82-(source-|motor-)/.test(id);
    case 'wiring': return /^rv82-(bb-|mini-pad$|core-|intake-(bridge$|wire-comb$)|color-wire-rack$|servo-wire-rack-|exit-wire-rack-)/.test(id);
    case 'usb': return id.startsWith('rv82-usb-');
  }
}
export function recycling82GuidePhotos(name: string): {path:string;label:string;reference:boolean;source?:string;product?:number}[] {
  const index = recycling82GuidedBuild.parts.findIndex(p => p[0] === name), ref = recycling82GuideReferences[index];
  return ref ? [{ path: './images/recycling82-guide-kit/' + ref.id + '.png', label: 'Matched workshop render · ' + ref.label, reference: true }] : [];
}
