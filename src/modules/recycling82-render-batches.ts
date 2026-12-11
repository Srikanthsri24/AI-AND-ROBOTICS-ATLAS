import { BatchedMesh, Color, Group, Material, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, type BufferGeometry, type BufferAttribute } from 'three';

type Paint = MeshStandardMaterial | MeshBasicMaterial;
type Entry = { source: Mesh; batch: BatchedMesh; instance: number; geometry: number; matrix: Matrix4; colour: Color; visible: boolean };
type Copy = { source: BufferGeometry; batch: BatchedMesh; id: number; revision: number };
type GeometryLayout = { names: string[]; attributes: object[]; counts: number[]; sizes: number[]; normalized: boolean[]; arrays: Function[]; indexed: boolean; layout: string; format: string };
type GeometryState = { layout: GeometryLayout; index: BufferAttribute | null; indexArray: object | undefined; indexVersion: number; buffers: object[]; versions: number[]; revision: number };
type Plan = { source: Mesh; material: Paint; geometry: BufferGeometry; layout: GeometryLayout; indexCount: number; key: string; castShadow: boolean; receiveShadow: boolean; order: number; layers: number; paint: string };
type MaterialKey = { values: unknown[]; key: string; maps: string[] };
const materialKeys = new WeakMap<Paint, MaterialKey>();
const textureSlots = new WeakMap<Material, string[]>();
const shaderProperties = [
  'type', 'side', 'shadowSide', 'roughness', 'metalness', 'emissiveIntensity',
  'wireframe', 'wireframeLinewidth', 'vertexColors', 'flatShading', 'fog',
  'toneMapped', 'dithering', 'depthTest', 'depthWrite', 'depthFunc',
  'colorWrite', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits',
  'alphaTest', 'alphaHash', 'alphaToCoverage', 'premultipliedAlpha',
  'blending', 'blendSrc', 'blendDst', 'blendEquation', 'blendSrcAlpha',
  'blendDstAlpha', 'blendEquationAlpha', 'blendAlpha', 'stencilWrite',
  'stencilWriteMask', 'stencilFunc', 'stencilRef', 'stencilFuncMask',
  'stencilFail', 'stencilZFail', 'stencilZPass', 'forceSinglePass',
  'envMapIntensity', 'lightMapIntensity', 'aoMapIntensity', 'bumpScale',
  'displacementScale', 'displacementBias', 'precision',
] as const;

function layout(g: BufferGeometry) {
  return (g.index ? 'indexed:' : 'plain:') + Object.keys(g.attributes).sort().map(name => {
    const a = g.attributes[name];
    return [name, a.itemSize, a.normalized, a.array.constructor.name, a.count].join('/');
  }).join(';');
}
function format(g: BufferGeometry) {
  // Counts belong to capacity/topology, not the shader's attribute format.
  return (g.index ? 'indexed:' : 'plain:') + Object.keys(g.attributes).sort().map(name => {
    const a = g.attributes[name];
    return [name, a.itemSize, a.normalized, a.array.constructor.name].join('/');
  }).join(';');
}
function drawn(o: Object3D) {
  for (let p: Object3D | null = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}
function orthogonal(m: Matrix4) {
  const e = m.elements, dot = (a: number, b: number) => e[a] * e[b] + e[a + 1] * e[b + 1] + e[a + 2] * e[b + 2];
  const norm = [0, 4, 8].map(a => Math.sqrt(dot(a, a)));
  return m.determinant() > 0 && [dot(0, 4) / (norm[0] * norm[1]), dot(0, 8) / (norm[0] * norm[2]), dot(4, 8) / (norm[1] * norm[2])].every(v => Math.abs(v) < 1e-7);
}
function paintKey(m: Paint) {
  const p = m as unknown as Record<string, unknown>;
  const previous = materialKeys.get(m), emissive = 'emissive' in m ? m.emissive : null;
  const tail = [emissive?.r, emissive?.g, emissive?.b, m.blendColor.r, m.blendColor.g, m.blendColor.b];
  let same = !!previous;
  if (previous) {
    for (let i = 0; i < shaderProperties.length; i++) if (previous.values[i] !== p[shaderProperties[i]]) { same = false; break; }
    if (same) for (let i = 0; i < tail.length; i++) if (previous.values[i + shaderProperties.length] !== tail[i]) { same = false; break; }
    if (same) return previous;
  }
  const values = [...shaderProperties.map(k => p[k]), ...tail];
  const next = { values, key: JSON.stringify(values), maps: previous?.maps ?? Object.keys(m).filter(k => k === 'map' || k.endsWith('Map')) };
  materialKeys.set(m, next); return next;
}

/** Render-only copies of the exact authored meshes. Original geometry, poses,
 * names, colours, visibility and raycast handlers remain the physical/picking
 * authority. The copies live outside that hierarchy and never intercept rays.
 * No geometry decimation, category substitutions or simulation timing changes.
 */
export class Recycling82RenderBatches {
  readonly display = new Group();
  readonly entries: Entry[] = [];
  private copies: Copy[] = [];
  private hidden = new Map<Material, boolean>();
  private plan: Plan[] = [];
  private matrix = new Matrix4();
  private inverse = new Matrix4();
  private states = new WeakMap<BufferGeometry, GeometryState>();
  private frameStates = new Map<BufferGeometry, GeometryState>();
  private planned = new WeakMap<Mesh, Plan>();
  enabled = true;

  constructor(readonly root: Object3D, readonly scene: Object3D) {
    this.display.name = 'rv82-render-only-batches';
    this.display.userData.inspectionOverlay = true;
    scene.add(this.display);
  }
  private eligible(mesh: Mesh) {
    const g = mesh.geometry, m = mesh.material;
    if (Array.isArray(m)) return false;
    const constructor: unknown = m.constructor;
    if (constructor !== MeshStandardMaterial && constructor !== MeshBasicMaterial) return false;
    if ((!m.visible && !this.hidden.has(m)) || m.transparent || m.opacity !== 1 || m.clippingPlanes?.length || m.onBeforeCompile !== Material.prototype.onBeforeCompile || mesh.onBeforeRender !== Object3D.prototype.onBeforeRender || mesh.onBeforeShadow !== Object3D.prototype.onBeforeShadow) return false;
    if ((mesh as any).isInstancedMesh || (mesh as any).isSkinnedMesh || (mesh as any).isBatchedMesh || 'text' in mesh || mesh.morphTargetInfluences?.length) return false;
    for (let p: Object3D | null = mesh; p; p = p.parent) if (p.userData.inspectionOverlay || (p.type === 'Group' && p.renderOrder !== 0)) return false;
    if (!g.attributes.position || Object.keys(g.morphAttributes).length || g.drawRange.start !== 0 || g.drawRange.count < (g.index?.count ?? g.attributes.position.count) || !orthogonal(mesh.matrixWorld)) return false;
    if (Object.values(g.attributes).some(a => 'isInterleavedBufferAttribute' in a || !a.array || a.count !== g.attributes.position.count)) return false;
    // Texture-backed screens and advanced/custom materials retain their original renderer.
    let maps = textureSlots.get(m);
    if (!maps) { maps = Object.keys(m).filter(k => k === 'map' || k.endsWith('Map')); textureSlots.set(m, maps); }
    const properties = m as unknown as Record<string, unknown>;
    for (const key of maps) if (properties[key]) return false;
    return true;
  }
  private geometryState(g: BufferGeometry) {
    const seen = this.frameStates.get(g);
    if (seen) return seen;
    const previous = this.states.get(g), names = Object.keys(g.attributes), old = previous?.layout;
    let sameLayout = !!old && old.indexed === !!g.index && old.names.length === names.length;
    let sameBuffers = !!previous && previous.index === g.index && previous.indexArray === g.index?.array && previous.indexVersion === (g.index?.version ?? -1);
    if (old && sameLayout) for (let i = 0; i < old.names.length; i++) {
      const a = g.attributes[old.names[i]];
      if (!a || a !== old.attributes[i] || a.count !== old.counts[i] || a.itemSize !== old.sizes[i] || a.normalized !== old.normalized[i] || a.array.constructor !== old.arrays[i]) { sameLayout = false; break; }
      if (previous && (a.array !== previous.buffers[i] || ('version' in a ? a.version : a.data.version) !== previous.versions[i])) sameBuffers = false;
    }
    let next = previous;
    if (!sameLayout || !sameBuffers) {
      const fields = sameLayout ? old! : (() => {
        names.sort();
        return { names, attributes: names.map(n => g.attributes[n]), counts: names.map(n => g.attributes[n].count), sizes: names.map(n => g.attributes[n].itemSize), normalized: names.map(n => g.attributes[n].normalized), arrays: names.map(n => g.attributes[n].array.constructor), indexed: !!g.index, layout: layout(g), format: format(g) };
      })();
      next = { layout: fields, index: g.index, indexArray: g.index?.array, indexVersion: g.index?.version ?? -1, buffers: fields.names.map(n => g.attributes[n].array), versions: fields.names.map(n => { const a = g.attributes[n]; return 'version' in a ? a.version : a.data.version; }), revision: (previous?.revision ?? 0) + 1 };
      this.states.set(g, next);
    }
    this.frameStates.set(g, next!); return next!;
  }
  private planFor(mesh: Mesh, paint: string) {
    const previous = this.planned.get(mesh), fields = this.geometryState(mesh.geometry).layout, count = mesh.geometry.index?.count ?? 0;
    if (previous && previous.material === mesh.material && previous.geometry === mesh.geometry && previous.layout === fields && previous.indexCount === count && previous.paint === paint && previous.castShadow === mesh.castShadow && previous.receiveShadow === mesh.receiveShadow && previous.order === mesh.renderOrder && previous.layers === mesh.layers.mask) return previous;
    const key = paint + '|' + fields.format + '|' + [mesh.castShadow, mesh.receiveShadow, mesh.renderOrder, mesh.layers.mask].join(':');
    const next = { source: mesh, material: mesh.material as Paint, geometry: mesh.geometry, layout: fields, indexCount: count, key, paint, castShadow: mesh.castShadow, receiveShadow: mesh.receiveShadow, order: mesh.renderOrder, layers: mesh.layers.mask };
    this.planned.set(mesh, next); return next;
  }
  private release() {
    for (const [material, visible] of this.hidden) material.visible = visible;
    this.hidden.clear();
    for (const batch of [...this.display.children] as BatchedMesh[]) {
      this.display.remove(batch); batch.dispose(); (batch.material as Material).dispose();
    }
    this.entries.length = 0; this.copies = []; this.plan = [];
  }
  sync() {
    if (!this.enabled) { if (this.entries.length) this.release(); return; }
    this.frameStates.clear();
    this.root.updateWorldMatrix(true, true);
    this.display.updateWorldMatrix(true, false);
    const all: Mesh[] = [], candidates = new Set<Mesh>();
    this.scene.traverse(o => { if ((o as Mesh).isMesh && !o.userData.r82RenderCopy) all.push(o as Mesh); });
    this.root.traverse(o => { if ((o as Mesh).isMesh && this.eligible(o as Mesh)) candidates.add(o as Mesh); });
    // A material shared with an unsupported or out-of-root mesh must stay drawn.
    const rejected = new Set<Material>();
    for (const mesh of all) if (!candidates.has(mesh)) for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) rejected.add(m);
    for (const mesh of candidates) if (rejected.has(mesh.material as Material)) candidates.delete(mesh);
    const keys = new Map<Material, string>(), grouped = new Map<string, Plan[]>();
    for (const mesh of candidates) {
      const material = mesh.material as Paint;
      if (!keys.has(material)) keys.set(material, paintKey(material).key);
      const item = this.planFor(mesh, keys.get(material)!);
      const group = grouped.get(item.key) ?? []; group.push(item); grouped.set(item.key, group);
    }
    // Keep singleton materials original; shared materials are all-or-nothing.
    const singletons = new Set<Material>();
    for (const meshes of grouped.values()) if (meshes.length < 2) for (const mesh of meshes) singletons.add(mesh.material as Material);
    let changed = true;
    while (changed) {
      changed = false;
      for (const [key, meshes] of grouped) {
        const retained = meshes.filter(mesh => !singletons.has(mesh.material as Material));
        if (retained.length < 2) {
          for (const mesh of retained) { singletons.add(mesh.material as Material); changed = true; }
          grouped.delete(key);
        } else grouped.set(key, retained);
      }
    }
    const plan = [...grouped.values()].flat();
    let samePlan = plan.length === this.plan.length;
    if (samePlan) for (let i = 0; i < plan.length; i++) if (plan[i] !== this.plan[i]) { samePlan = false; break; }
    if (!samePlan) {
      this.release();
      for (const items of grouped.values()) {
        const meshes = items.map(item => item.source);
        const geometries = [...new Set(meshes.map(mesh => mesh.geometry))];
        const material = (meshes[0].material as Paint).clone(); material.visible = true; material.color.setRGB(1, 1, 1);
        const batch = new BatchedMesh(meshes.length, geometries.reduce((n, g) => n + g.attributes.position.count, 0), geometries.reduce((n, g) => n + (g.index?.count ?? 0), 0), material);
        batch.name = 'rv82-exact-render-batch'; batch.userData.r82RenderCopy = true;
        batch.frustumCulled = false; batch.perObjectFrustumCulled = false; batch.sortObjects = false;
        batch.castShadow = meshes[0].castShadow; batch.receiveShadow = meshes[0].receiveShadow; batch.renderOrder = meshes[0].renderOrder; batch.layers.mask = meshes[0].layers.mask;
        batch.raycast = () => {};
        const geometryIds = new Map<BufferGeometry, number>();
        for (const geometry of geometries) {
          const id = batch.addGeometry(geometry); geometryIds.set(geometry, id);
          this.copies.push({ source: geometry, batch, id, revision: this.geometryState(geometry).revision });
        }
        for (const source of meshes) {
          const geometry = geometryIds.get(source.geometry)!, instance = batch.addInstance(geometry);
          this.entries.push({ source, batch, geometry, instance, matrix: new Matrix4().makeScale(0, 0, 0), colour: new Color(-1, -1, -1), visible: false });
          if (!this.hidden.has(source.material as Material)) this.hidden.set(source.material as Material, (source.material as Material).visible);
        }
        this.display.add(batch);
      }
      for (const material of this.hidden.keys()) material.visible = false;
      this.plan = plan;
    }
    for (const copy of this.copies) {
      const value = this.geometryState(copy.source).revision;
      if (copy.revision !== value) { copy.batch.setGeometryAt(copy.id, copy.source); copy.revision = value; }
    }
    this.inverse.copy(this.display.matrixWorld).invert();
    for (const entry of this.entries) {
      this.matrix.multiplyMatrices(this.inverse, entry.source.matrixWorld);
      if (!entry.matrix.equals(this.matrix)) { entry.batch.setMatrixAt(entry.instance, this.matrix); entry.matrix.copy(this.matrix); }
      const colour = (entry.source.material as Paint).color;
      if (!entry.colour.equals(colour)) { entry.batch.setColorAt(entry.instance, colour); entry.colour.copy(colour); }
      const visible = drawn(entry.source);
      // Always initialize the batch's default-true visibility on its first sync.
      if (entry.visible !== visible || !entry.batch.userData.initialized) { entry.batch.setVisibleAt(entry.instance, visible); entry.visible = visible; }
    }
    for (const batch of this.display.children) batch.userData.initialized = true;
  }
  dispose() { this.release(); this.display.removeFromParent(); }
}
