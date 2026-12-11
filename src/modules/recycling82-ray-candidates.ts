import { MeshBVH, CENTER, acceleratedRaycast, type MeshBVHOptions } from 'three-mesh-bvh';
import { Box3, Matrix4, Vector3, type BufferGeometry, type InstancedMesh, Mesh, type Object3D, Raycaster, type Intersection } from 'three';

type Position = BufferGeometry['attributes']['position'];
const geometryVersions = new WeakMap<BufferGeometry, { position: Position; version: number }>();
const worldBounds = new WeakMap<Object3D, { geometry: BufferGeometry; matrix: Matrix4; local: Box3; world: Box3 }>();
const version = (position: Position) => 'data' in position ? position.data.version : position.version;
const epsilon = 1e-5;
function bounds(object: Object3D) {
  const mesh = object as Mesh;
  // Deformed or custom non-mesh objects are never rejected by this broad phase.
  if (!mesh.isMesh || (mesh as any).isSkinnedMesh || mesh.morphTargetInfluences?.some(value => value !== 0)) return null;
  const geometry = mesh.geometry, position = geometry.attributes.position;
  if (!position) return null;
  const previous = geometryVersions.get(geometry), currentVersion = version(position);
  if (!geometry.boundingBox || !previous || previous.position !== position || previous.version !== currentVersion) {
    geometry.computeBoundingBox(); geometryVersions.set(geometry, { position, version: currentVersion });
  }
  let local = geometry.boundingBox;
  if ((mesh as InstancedMesh).isInstancedMesh) {
    // Read the actual instance matrices/count, including direct setMatrixAt calls.
    const instances = mesh as InstancedMesh; instances.computeBoundingBox(); local = instances.boundingBox;
  }
  if (!local || local.isEmpty()) return null;
  const cached = worldBounds.get(object);
  if (cached && cached.geometry === geometry && cached.matrix.equals(mesh.matrixWorld) && cached.local.equals(local)) return cached.world;
  const world = local.clone().applyMatrix4(mesh.matrixWorld).expandByScalar(epsilon);
  worldBounds.set(object, { geometry, matrix: mesh.matrixWorld.clone(), local: local.clone(), world });
  return world;
}
/** Conservative finite-ray broad phase for the retained rigid triangle meshes.
 * It only rejects boxes outside the actual near/far segment. The original
 * exact triangle/material intersection stage still follows this filter.
 * Cache reuse requires matching geometry buffers, actual matrices and bounds;
 * no sample name, route, UI flag or controller state participates. */
export function recycling82RayCandidates(objects: readonly Object3D[], raycaster: Raycaster) {
  if (!Number.isFinite(raycaster.far)) return [...objects];
  const start = raycaster.ray.at(Math.max(0, raycaster.near), new Vector3()), hit = new Vector3();
  const reach = Math.max(0, raycaster.far - Math.max(0, raycaster.near)) + epsilon;
  return objects.filter(object => {
    const box = bounds(object);
    if (!box || box.containsPoint(start)) return true;
    return !!raycaster.ray.intersectBox(box, hit) && hit.distanceToSquared(start) <= reach * reach;
  });
}

// Dense formed leads retain every original triangle. Only their query index is
// accelerated, and indirect mode leaves the actual index/vertex buffers intact.
type TriangleIndex = NonNullable<BufferGeometry['index']>;
type TubeTree = { tree: MeshBVH; position: Position; positionVersion: number; positionArray: Position['array']; index: TriangleIndex; indexVersion: number };
const tubeTrees = new WeakMap<BufferGeometry, TubeTree>();
const standardRaycast = Mesh.prototype.raycast;
function prepareTube(mesh: Mesh) {
  const geometry = mesh.geometry, position = geometry.attributes.position, index = geometry.index;
  const parameters = (geometry as any).parameters;
  if (mesh.raycast !== standardRaycast || geometry.type !== 'TubeGeometry' || Array.isArray(mesh.material) || geometry.groups.length || !position || !index || index.count < 1500 || geometry.drawRange.start !== 0 || geometry.drawRange.count < index.count || mesh.morphTargetInfluences?.some(value => value !== 0)) return false;
  if (index.count !== parameters.tubularSegments * parameters.radialSegments * 6 || position.count !== (parameters.tubularSegments + 1) * (parameters.radialSegments + 1)) return false;
  let cached = tubeTrees.get(geometry);
  if (geometry.boundsTree && geometry.boundsTree !== cached?.tree) return false;
  const currentVersion = version(position);
  if (!cached || cached.index !== index || cached.indexVersion !== index.version) {
    const options: MeshBVHOptions & { indirect: true } = { indirect: true, strategy: CENTER, maxLeafTris: 10, setBoundingBox: false, verbose: false };
    const tree = new MeshBVH(geometry, options);
    cached = { tree, position, positionVersion: currentVersion, positionArray: position.array, index, indexVersion: index.version };
    tubeTrees.set(geometry, cached); geometry.boundsTree = tree;
  } else if (cached.position !== position || cached.positionVersion !== currentVersion || cached.positionArray !== position.array) {
    cached.tree.refit(); cached.position = position; cached.positionVersion = currentVersion; cached.positionArray = position.array;
  }
  return geometry.boundsTree === cached.tree;
}
/** Exact non-recursive intersections for these physical observers, with the
 * default triangle path retained for custom raycasts, partial/morphed geometry,
 * unsupported shapes and near/far boundary cases. Picking prototypes are never
 * replaced. Moving cable buffers refit their indirect trees before querying. */
export function recycling82IntersectMeshes(objects: readonly Object3D[], raycaster: Raycaster) {
  const intersections: Intersection[] = [];
  const finite = Number.isFinite(raycaster.near) && Number.isFinite(raycaster.far);
  const padded = finite ? new Raycaster(raycaster.ray.origin, raycaster.ray.direction, Math.max(0, raycaster.near - epsilon), raycaster.far + epsilon) : null;
  for (const object of recycling82RayCandidates(objects, raycaster)) {
    if (!object.layers.test(raycaster.layers)) continue;
    const mesh = object as Mesh;
    if (padded && mesh.isMesh && prepareTube(mesh)) {
      const hits: Intersection[] = []; acceleratedRaycast.call(mesh, padded, hits);
      if (hits.some(hit => Math.abs(hit.distance - raycaster.near) <= epsilon || Math.abs(hit.distance - raycaster.far) <= epsilon)) standardRaycast.call(mesh, raycaster, intersections);
      else { hits.sort((a, b) => (a.faceIndex ?? 0) - (b.faceIndex ?? 0)); intersections.push(...hits); }
    } else object.raycast(raycaster, intersections);
  }
  return intersections.sort((a, b) => a.distance - b.distance);
}
