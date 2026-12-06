import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { ParametricGeometry } from "three/examples/jsm/geometries/ParametricGeometry.js";
import { R0, L, radiusAt, heightAt, surfacePoint } from "./geometry";

// ════════════════════════════════════════════════════════════════
//  WormholeScene — the 3D content of the lab.
//    always:            surface, throat ring, mouth labels, orbit
//    module "geometry": the ring at the chosen ℓ, the path walked
//                       from the throat, and a probe marker
//  The math itself lives in geometry.js.
// ════════════════════════════════════════════════════════════════

// grid density: how many coordinate lines to draw
const LINES_AROUND = 24; // lines of constant angle (running along the tunnel)
const LINES_ALONG = 24;  // rings of constant ell (circling the tunnel)

// mesh resolution: more segments = smoother curve, still one draw call
const SEGMENTS_AROUND = 96;
const SEGMENTS_ALONG = 128;

// Where things sit around the tunnel (angles, relative to the starting
// camera at +x/+z): the probe faces the camera, the mouth labels sit
// on the right-hand rim and the throat label on the left, so they
// never stack on top of each other.
const FACING = Math.PI / 4;
const RIGHT_SIDE = -Math.PI / 4;
const LEFT_SIDE = (3 * Math.PI) / 4;

// ParametricGeometry calls this once per vertex, with u and v each
// running from 0 to 1. We stretch them onto our real coordinates:
//   u: 0 → 1  becomes  theta: 0 → 2π     (once around the tunnel)
//   v: 0 → 1  becomes  ell:  -L → +L     (Mouth B, through the throat, to Mouth A)
// and let geometry.js place the point:
//   x = r·cos(theta),  y = height(ell),  z = r·sin(theta)
function wormholePoint(u, v, target) {
  const theta = u * Math.PI * 2;
  const ell = (v * 2 - 1) * L;
  surfacePoint(theta, ell, target);
}

// ────────────────────────────────────────────────────────────────
//  Grid shader
//  ParametricGeometry stores each vertex's (u, v) as its uv. In the
//  fragment shader we light up pixels where u or v is close to a
//  multiple of 1/LINES. Those are exactly the lines of constant theta
//  and constant ell, so the grid IS the coordinate system.
//  Rings are evenly spaced in ell, so each ring is the same walking
//  distance from the next, even where they look squashed together.
// ────────────────────────────────────────────────────────────────

const gridVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const gridFragment = /* glsl */ `
  uniform vec3 uGrid;
  uniform vec3 uFill;
  uniform float uFillAlpha;
  uniform vec2 uLines;
  varying vec2 vUv;

  // 1.0 on a grid line, 0.0 between lines. fwidth() measures how much
  // the coordinate changes across one pixel, so lines stay ~1px wide
  // and crisp at any zoom.
  float gridLine(float coord, float count) {
    float x = coord * count;
    float distToLine = abs(fract(x - 0.5) - 0.5);
    return 1.0 - smoothstep(0.0, fwidth(x) * 1.2, distToLine);
  }

  void main() {
    float line = max(gridLine(vUv.x, uLines.x), gridLine(vUv.y, uLines.y));

    // fade out toward both mouths so the edges dissolve into space
    float distFromThroat = abs(vUv.y * 2.0 - 1.0);
    float fade = 1.0 - smoothstep(0.7, 1.0, distFromThroat);

    vec3 color = uGrid * line + uFill * uFillAlpha;
    gl_FragColor = vec4(color, fade);
    #include <colorspace_fragment>
  }
`;

// "rgba(157, 123, 216, 0.25)" → { color, alpha }. THREE.Color can't hold
// alpha, so we split it off ourselves.
function parseCssColor(css) {
  const m = css.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const [r, g, b, a = 1] = m[1].split(",").map((s) => parseFloat(s));
    return { color: new THREE.Color(r / 255, g / 255, b / 255), alpha: a };
  }
  return { color: new THREE.Color(css), alpha: 1 };
}

// ────────────────────────────────────────────────────────────────

function WormholeSurface({ theme }) {
  // built once; one geometry = one draw call
  const geometry = useMemo(
    () => new ParametricGeometry(wormholePoint, SEGMENTS_AROUND, SEGMENTS_ALONG),
    []
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(() => {
    const dim = parseCssColor(theme.gridDim);
    return {
      uGrid: { value: new THREE.Color(theme.grid) },
      uFill: { value: dim.color },
      uFillAlpha: { value: dim.alpha * 0.25 }, // faint tint between lines
      uLines: { value: new THREE.Vector2(LINES_AROUND, LINES_ALONG) },
    };
  }, [theme]);

  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        vertexShader={gridVertex}
        fragmentShader={gridFragment}
        uniforms={uniforms}
        side={THREE.DoubleSide}
        // additive: overlapping front/back lines simply add up, so draw
        // order doesn't matter and we can skip depth sorting
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        // three normally draws transparent double-sided meshes in two
        // passes (back, then front). Additive blending doesn't need that,
        // so keep it to a single draw call.
        forceSinglePass
      />
    </mesh>
  );
}

function ThroatRing({ theme }) {
  const haloRef = useRef();
  const accent = useMemo(() => new THREE.Color(theme.accent), [theme]);

  // slow breathing glow. Mutates the material directly, no React state.
  useFrame(({ clock }) => {
    haloRef.current.material.opacity = 0.22 + 0.08 * Math.sin(clock.elapsedTime * 1.5);
  });

  // torus lies in the XY plane by default; rotate it flat into XZ so it
  // wraps around the throat (radius R0, at height 0)
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {/* bright core */}
      <mesh>
        <torusGeometry args={[R0, 0.018, 12, 128]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      {/* soft halo: a fatter, faint copy that adds light on top */}
      <mesh ref={haloRef}>
        <torusGeometry args={[R0, 0.09, 16, 128]} />
        <meshBasicMaterial
          color={accent}
          toneMapped={false}
          transparent
          opacity={0.25}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ── module: Spacetime Geometry ──────────────────────────────────

// A unit circle in the XZ plane. We reuse it for "the ring at ℓ" by
// scaling it to radius r(ℓ) and lifting it to height(ℓ): the points
// never change while you drag the slider, only the transform does.
const UNIT_CIRCLE = Array.from({ length: 129 }, (_, i) => {
  const a = (i / 128) * Math.PI * 2;
  return [Math.cos(a), 0, Math.sin(a)];
});

function GeometryProbe({ theme, ell }) {
  const r = radiusAt(ell);
  const h = heightAt(ell);

  // The path you walked: from the throat (ℓ = 0) to the probe, along a
  // line of constant theta. Its length measured along the surface is
  // exactly |ℓ|. That's what "proper distance" means.
  const path = useMemo(() => {
    const steps = 64;
    const pts = [];
    const p = new THREE.Vector3();
    for (let i = 0; i <= steps; i++) {
      surfacePoint(FACING, (ell * i) / steps, p);
      pts.push(p.toArray());
    }
    return pts;
  }, [ell]);

  const probe = surfacePoint(FACING, ell, new THREE.Vector3());

  return (
    <>
      {/* the ring of constant ℓ: circumference 2πr(ℓ) */}
      {/* (line width is in screen pixels, so scaling keeps it 2px thick) */}
      <group scale={[r, 1, r]} position={[0, h, 0]}>
        <Line points={UNIT_CIRCLE} color={theme.ink} lineWidth={2} toneMapped={false} />
      </group>

      {/* the walked path, throat → probe */}
      {Math.abs(ell) > 0.01 && (
        <Line points={path} color={theme.accent} lineWidth={2} toneMapped={false} />
      )}

      {/* the probe */}
      <mesh position={probe}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshBasicMaterial color={theme.accent} toneMapped={false} />
      </mesh>
      <Html position={probe} style={{ pointerEvents: "none" }}>
        <div className="wh-probe">
          ℓ {ell >= 0 ? "+" : "−"}{Math.abs(ell).toFixed(2)}
          <small>r {r.toFixed(2)}</small>
        </div>
      </Html>
    </>
  );
}

// ── labels ──────────────────────────────────────────────────────

function Label({ position, className = "", title, note }) {
  return (
    <Html position={position} center style={{ pointerEvents: "none" }}>
      <div className={`wh-label ${className}`}>
        {title}
        <small>{note}</small>
      </div>
    </Html>
  );
}

// a point at radius `radius`, height `y`, at angle `theta` around the axis
const around = (theta, radius, y) => [radius * Math.cos(theta), y, radius * Math.sin(theta)];

function Labels() {
  const rim = radiusAt(L) * 0.8; // a little inside the faded edge
  const rimHeight = heightAt(L * 0.8) + 0.35;

  return (
    <>
      <Label
        className="wh-label--throat"
        position={around(LEFT_SIDE, R0 + 1.1, 0)}
        title="Throat"
        note="ℓ = 0 · r = r₀ (minimum)"
      />
      <Label position={around(RIGHT_SIDE, rim, rimHeight)} title="Mouth A" note="ℓ → +L" />
      <Label position={around(RIGHT_SIDE, rim, -rimHeight)} title="Mouth B" note="ℓ → −L" />
    </>
  );
}

export default function WormholeScene({ theme, module, ell }) {
  return (
    <>
      <WormholeSurface theme={theme} />
      <ThroatRing theme={theme} />
      <Labels />
      {module === "geometry" && <GeometryProbe theme={theme} ell={ell} />}
      <OrbitControls
        enableDamping
        enablePan={false}
        minDistance={3}
        maxDistance={22}
        target={[0, 0, 0]}
      />
    </>
  );
}
