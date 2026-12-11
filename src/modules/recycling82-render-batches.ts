import { BatchedMesh, Color, Group, Material, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, type BufferGeometry } from 'three';

type Paint = MeshStandardMaterial | MeshBasicMaterial;
type Entry = { source: Mesh; batch: BatchedMesh; instance: number; geometry: number; matrix: Matrix4; colour: Color; visible: boolean };
type Copy = { source: BufferGeometry; batch: BatchedMesh; id: number; revision: string };
type GeometryLayout = { names: string[]; attributes: object[]; counts: number[]; sizes: number[]; normalized: boolean[]; arrays: Function[]; indexed: boolean; layout: string; format: string };
type MaterialKey = { values: unknown[]; key: string; maps: string[] };
const materialKeys = new WeakMap<Paint, MaterialKey>();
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
function revision(g: BufferGeometry) {
  return [g.index?.version, ...Object.keys(g.attributes).sort().map(name => {
    const a = g.attributes[name];
    return name + ':' + ('version' in a ? a.version : a.data.version);
  })].join('|');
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
  if (previous && shaderProperties.every((k, i) => previous.values[i] === p[k]) && tail.every((v, i) => previous.values[i + shaderProperties.length] === v)) return previous;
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
  private topology = '';
  private matrix = new Matrix4();
  private inverse = new Matrix4();
  private ids = new WeakMap<object, number>();
  private serial = 0;
  private layouts = new WeakMap<BufferGeometry, GeometryLayout>();
  enabled = true;

  constructor(readonly root: Object3D, readonly scene: Object3D) {
    this.display.name = 'rv82-render-only-batches';
    this.display.userData.inspectionOverlay = true;
    scene.add(this.display);
  }
  private id(object: object) {
    if (!this.ids.has(object)) this.ids.set(object, ++this.serial);
    return this.ids.get(object)!;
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
    if (Object.values(g.attributes).some(a => 'isInterleavedBufferAttribute' in a || a.count !== g.attributes.position.count)) return false;
    // Texture-backed screens and advanced/custom materials retain their original renderer.
    const info = paintKey(m as Paint), properties = m as unknown as Record<string, unknown>;
    if (info.maps.some(k => properties[k])) return false;
    return true;
  }
  private geometryLayout(g: BufferGeometry) {
    const names = Object.keys(g.attributes).sort(), previous = this.layouts.get(g);
    if (previous && previous.indexed === !!g.index && previous.names.length === names.length && names.every((name, i) => { const a = g.attributes[name]; return name === previous.names[i] && a === previous.attributes[i] && a.count === previous.counts[i] && a.itemSize === previous.sizes[i] && a.normalized === previous.normalized[i] && a.array.constructor === previous.arrays[i]; })) return previous;
    const next = { names, attributes: names.map(n => g.attributes[n]), counts: names.map(n => g.attributes[n].count), sizes: names.map(n => g.attributes[n].itemSize), normalized: names.map(n => g.attributes[n].normalized), arrays: names.map(n => g.attributes[n].array.constructor), indexed: !!g.index, layout: layout(g), format: format(g) };
    this.layouts.set(g, next); return next;
  }
  private release() {
    for (const [material, visible] of this.hidden) material.visible = visible;
    this.hidden.clear();
    for (const batch of [...this.display.children] as BatchedMesh[]) {
      this.display.remove(batch); batch.dispose(); (batch.material as Material).dispose();
    }
    this.entries.length = 0; this.copies = []; this.topology = '';
  }
  sync() {
    if (!this.enabled) { if (this.entries.length) this.release(); return; }
    this.root.updateWorldMatrix(true, true);
    this.display.updateWorldMatrix(true, false);
    const all: Mesh[] = [], candidates = new Set<Mesh>();
    this.scene.traverse(o => { if ((o as Mesh).isMesh && !o.userData.r82RenderCopy) all.push(o as Mesh); });
    this.root.traverse(o => { if ((o as Mesh).isMesh && this.eligible(o as Mesh)) candidates.add(o as Mesh); });
    // A material shared with an unsupported or out-of-root mesh must stay drawn.
    const rejected = new Set<Material>();
    for (const mesh of all) if (!candidates.has(mesh)) for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) rejected.add(m);
    for (const mesh of candidates) if (rejected.has(mesh.material as Material)) candidates.delete(mesh);
    const keys = new Map<Material, string>(), grouped = new Map<string, Mesh[]>();
    for (const mesh of candidates) {
      const material = mesh.material as Paint;
      if (!keys.has(material)) keys.set(material, paintKey(material).key);
      const key = keys.get(material) + '|' + this.geometryLayout(mesh.geometry).format + '|' + [mesh.castShadow, mesh.receiveShadow, mesh.renderOrder, mesh.layers.mask].join(':');
      const group = grouped.get(key) ?? []; group.push(mesh); grouped.set(key, group);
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
    const stamp = [...grouped].map(([key, meshes]) => key + meshes.map(mesh => [this.id(mesh), this.id(mesh.material), this.id(mesh.geometry), this.id(this.geometryLayout(mesh.geometry)), mesh.geometry.index?.count ?? 0].join(':')).join(',')).join('\n');
    if (stamp !== this.topology) {
      this.release();
      for (const meshes of grouped.values()) {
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
          this.copies.push({ source: geometry, batch, id, revision: this.bufferRevision(geometry) });
        }
        for (const source of meshes) {
          const geometry = geometryIds.get(source.geometry)!, instance = batch.addInstance(geometry);
          this.entries.push({ source, batch, geometry, instance, matrix: new Matrix4().makeScale(0, 0, 0), colour: new Color(-1, -1, -1), visible: false });
          if (!this.hidden.has(source.material as Material)) this.hidden.set(source.material as Material, (source.material as Material).visible);
        }
        this.display.add(batch);
      }
      for (const material of this.hidden.keys()) material.visible = false;
      this.topology = stamp;
    }
    for (const copy of this.copies) {
      const value = this.bufferRevision(copy.source);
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
  private bufferRevision(g: BufferGeometry) {
    return revision(g) + ':' + [g.index, g.index?.array, ...Object.keys(g.attributes).sort().flatMap(k => [g.attributes[k], g.attributes[k].array])].map(o => o ? this.id(o) : 0).join(':');
  }
  dispose() { this.release(); this.display.removeFromParent(); }
}
