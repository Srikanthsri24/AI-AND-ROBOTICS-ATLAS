import { Object3D } from 'three';

/** One synchronous observation, one first-preorder name lookup. Nothing is
 * retained across calls: removed, renamed and newly inserted parts are read on
 * the next call, including the same first match for duplicate names as Three.
 */
export function recycling82NameLookup(root: Object3D) {
  if (root.getObjectByName !== Object3D.prototype.getObjectByName) return root.getObjectByName.bind(root);
  const names = new Map<string, Object3D>();
  root.traverse(object => { if (!names.has(object.name)) names.set(object.name, object); });
  return (name: string) => names.get(name);
}
