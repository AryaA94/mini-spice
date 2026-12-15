// The cartoon chip mascot was retired with the cartoon look. This keeps the same
// calls the board makes, as no-ops, so nothing else needs to change.
export function initMascot() {
  return { say() {}, focus() {}, release() {}, react() {} };
}
