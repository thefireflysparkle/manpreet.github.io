// ════════════════════════════════════════════════════════════════
//  The Morris–Thorne geometry: one place for the math.
//  The 3D scene and the HUD readouts both use these functions, so
//  what you read on screen always matches what you see.
//
//  Shape knobs. Everything in the lab (surface, rings, labels,
//  readouts, slider range) is derived from these two numbers.
// ════════════════════════════════════════════════════════════════

export const R0 = 1;   // throat radius r0: the narrowest the wormhole gets
export const L = 4.5;  // how far along the tunnel we draw, on each side

// ────────────────────────────────────────────────────────────────
//  We describe the wormhole with two coordinates:
//
//    ell (ℓ)  "proper distance": how far you'd actually walk along the
//             tunnel, measured from the throat. Negative ℓ is one side
//             of the wormhole, positive ℓ is the other side, ℓ = 0 is
//             the throat itself.
//
//    theta    the angle around the tunnel, like longitude.
//
//  From ℓ we get two things:
//
//    r(ℓ) = sqrt(r0² + ℓ²)
//      The circumferential radius: walk once around the tunnel at
//      distance ℓ and the loop has length 2πr. Because ℓ² is never
//      negative, r can never be smaller than r0, and it equals r0
//      exactly when ℓ = 0. That's why the throat is the narrowest
//      ring: it's where you are zero distance from the middle.
//      Move away in either direction and ℓ² grows, so r grows.
//
//    height(ℓ) = r0 · asinh(ℓ / r0)
//      Real space isn't drawn on a page, so we "embed" one slice of the
//      wormhole as a surface in ordinary 3D space. This height is how
//      far up or down the surface has to bend so that distances along
//      it match the real ℓ. (It comes from integrating the Morris–Thorne
//      embedding equation with shape function b(r) = r0²/r.)
//      asinh keeps the sign of ℓ, so one side goes up and the other
//      goes down. Near the throat the surface is steep (almost a
//      vertical tube), and far away it flattens out, like a trumpet bell.
// ────────────────────────────────────────────────────────────────

export function radiusAt(ell) {
  return Math.sqrt(R0 * R0 + ell * ell);
}

export function heightAt(ell) {
  return R0 * Math.asinh(ell / R0);
}

// How fast the tunnel widens as you walk: dr/dℓ = ℓ / r.
// 0 at the throat (the walls are momentarily parallel), and it creeps
// toward 1 far away, where every step outward adds a full step of radius
// (flat space).
export function flareAt(ell) {
  return ell / radiusAt(ell);
}

// The 3D point on the surface at angle theta and proper distance ell.
// The tunnel's axis is the y axis (up).
export function surfacePoint(theta, ell, target) {
  const r = radiusAt(ell);
  return target.set(r * Math.cos(theta), heightAt(ell), r * Math.sin(theta));
}
