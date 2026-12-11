import type { Object3D } from 'three';
import { microServoGearStages } from '../data/micro-servo-gears';
/** Move the retained load, its coupling and authored gearbox in one render
 * tick. React remains responsible for manual/rest poses, not servo timing. */
export function recycling82ApplyServoPose(root: Object3D, hold: number, swivel: number) {
  if (![hold, swivel].every(Number.isFinite)) return false;
  const units = (['hold', 'swivel'] as const).map((unit, index) => ({
    unit, angle: [hold, swivel][index] * Math.PI / 180,
    load: root.getObjectByName(unit === 'hold' ? 'rv82-hold-gate' : 'rv82-swivel'),
    coupling: root.getObjectByName('rv82-' + unit + '-coupling-motion'),
    gears: microServoGearStages.map(stage => ({ stage, node: root.getObjectByName('rv82-' + unit + '-gear-' + stage.id) })),
  }));
  if (units.some(u => !u.load || !u.coupling || u.gears.some(g => !g.node))) return false;
  for (const u of units) {
    u.load!.rotation[u.unit === 'hold' ? 'x' : 'y'] = u.angle;
    u.coupling!.rotation.z = u.angle;
    for (const { node, stage } of u.gears) node!.rotation.z = u.angle * stage.ratio + stage.phase;
  }
  root.updateWorldMatrix(true, true);
  return true;
}
