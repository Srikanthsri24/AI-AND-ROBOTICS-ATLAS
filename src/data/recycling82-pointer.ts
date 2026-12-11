export type R82PointerPoint = { x: number; y: number };
/** Chrome retains subpixel PointerEvent coordinates but can truncate the later
 * MouseEvent click. Keep the same real pointer position for that click; do not
 * snap to parts or reuse a point from a different location. */
export function recycling82PointerPoint(event: { type: string; clientX: number; clientY: number }, previous: R82PointerPoint | null) {
  const current = { x: event.clientX, y: event.clientY };
  if (['pointerdown', 'pointermove', 'pointerup'].includes(event.type)) return { point: current, remember: current };
  if (event.type === 'pointercancel' || event.type === 'pointerleave') return { point: current, remember: null };
  const same = previous && Math.abs(current.x - previous.x) <= 1 && Math.abs(current.y - previous.y) <= 1;
  return { point: event.type === 'click' && same ? previous : current, remember: previous };
}
