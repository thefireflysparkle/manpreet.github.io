import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import WormholeScene from "./WormholeScene";
import { R0, L, radiusAt, heightAt, flareAt } from "./geometry";
import "./wormhole.css";

// ════════════════════════════════════════════════════════════════
//  WormholeLab: 0x04.A · Throat Geodesic Observatory
//  The /labs/wormhole page, dressed in the portfolio's HUD language.
//    top-left    identity + live readouts
//    top-right   module registry (Explore, Spacetime Geometry)
//    bottom      ℓ scrubber (geometry module) or controls hint
//    Canvas      full-viewport R3F scene (WormholeScene)
//
//  The active module lives in the URL (?module=geometry) so a module
//  can be linked to directly.
//
//  Colors: the 3D scene can't read CSS directly, so after the first
//  render we read the --wh-* variables off .lab-root and hand them to
//  the scene. CSS stays the single source of truth for the palette.
// ════════════════════════════════════════════════════════════════

const MODULES = [
  { id: "explore",  addr: "A.1", label: "EXPLORE",            atmos: "orbit the embedding" },
  { id: "geometry", addr: "A.2", label: "SPACETIME GEOMETRY", atmos: "walk proper distance ℓ" },
];

// WebGL capability check: same pattern as the portfolio, written
// inline so the lab imports nothing from the portfolio.
function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch (e) {
    return false;
  }
}

function readTheme(el) {
  const style = getComputedStyle(el);
  const read = (name) => style.getPropertyValue(name).trim();
  return {
    grid: read("--wh-grid"),
    gridDim: read("--wh-grid-dim"),
    accent: read("--wh-accent"),
    ink: read("--wh-ink"),
  };
}

// fixed-width signed numbers so the readouts don't jitter as they change
const signed = (n) => `${n < 0 ? "−" : "+"}${Math.abs(n).toFixed(3)}`;
const fixed = (n) => n.toFixed(3);

function Readout({ k, v, accent }) {
  return (
    <div className="lab-hud-row">
      <span className="lab-hud-key">{k}</span>
      <span className={`lab-hud-val ${accent ? "is-accent" : ""}`}>{v}</span>
    </div>
  );
}

function ExploreReadouts() {
  return (
    <>
      <Readout k="THROAT r₀" v={fixed(R0)} accent />
      <Readout k="THROAT 2πr₀" v={fixed(2 * Math.PI * R0)} />
      <Readout k="MOUTH r(L)" v={fixed(radiusAt(L))} />
      <Readout k="DEPTH Δz" v={fixed(2 * heightAt(L))} />
    </>
  );
}

function GeometryReadouts({ ell }) {
  const r = radiusAt(ell);
  return (
    <>
      <Readout k="PROPER ℓ" v={signed(ell)} accent />
      <Readout k="RADIUS r(ℓ)" v={fixed(r)} />
      <Readout k="HEIGHT z(ℓ)" v={signed(heightAt(ell))} />
      <Readout k="CIRC 2πr" v={fixed(2 * Math.PI * r)} />
      <Readout k="FLARE dr/dℓ" v={signed(flareAt(ell))} />
    </>
  );
}

function GeometryNotes({ ell }) {
  const side = Math.abs(ell) < 0.05 ? "the throat" : ell > 0 ? "Mouth A's side" : "Mouth B's side";
  return (
    <div className="lab-hud lab-notes">
      <div className="lab-hud-label">FIELD NOTES</div>
      <p>
        You are on <em>{side}</em>, having walked <em>{Math.abs(ell).toFixed(2)}</em> units
        from the throat along the amber path.
      </p>
      <p>
        The white ring is every point at that same distance. Its length is 2πr, and r
        never drops below r₀: the throat is the tightest the tunnel gets.
      </p>
      <p>
        dr/dℓ is how fast the walls open up. It is 0 at the throat (the walls run
        parallel) and approaches 1 far away, where space is nearly flat.
      </p>
    </div>
  );
}

function EllScrubber({ ell, setEll }) {
  // position of the thumb and the throat (center) as 0–100%
  const pct = ((ell + L) / (2 * L)) * 100;
  const lo = Math.min(pct, 50);
  const hi = Math.max(pct, 50);

  return (
    <div className="lab-hud lab-scrubber">
      <span className="lab-hud-key">ℓ</span>
      <div className="lab-scrubber-body">
        <input
          type="range"
          min={-L}
          max={L}
          step={0.01}
          value={ell}
          onChange={(e) => setEll(parseFloat(e.target.value))}
          aria-label="Proper distance ℓ from the throat"
          style={{ "--lo": `${lo}%`, "--hi": `${hi}%` }}
        />
        <div className="lab-scrubber-ticks">
          <button onClick={() => setEll(-L)}>MOUTH B · −L</button>
          <button onClick={() => setEll(0)}>THROAT · 0</button>
          <button onClick={() => setEll(L)}>MOUTH A · +L</button>
        </div>
      </div>
    </div>
  );
}

export default function WormholeLab() {
  const hasWebGL = useMemo(detectWebGL, []);
  const rootRef = useRef(null);
  const [theme, setTheme] = useState(null);
  const [ell, setEll] = useState(1.5);

  const [params, setParams] = useSearchParams();
  const module = params.get("module") === "geometry" ? "geometry" : "explore";
  const setModule = (id) =>
    setParams(id === "explore" ? {} : { module: id }, { replace: true });

  // runs before the browser paints, so the canvas never flashes
  // with missing colors
  useLayoutEffect(() => {
    setTheme(readTheme(rootRef.current));
  }, []);

  return (
    <div className="lab-root" ref={rootRef}>
      {hasWebGL && theme && (
        <div className="lab-canvas">
          <Canvas
            camera={{ position: [8.6, 3.6, 8.6], fov: 45, near: 0.1, far: 100 }}
            // alpha: transparent canvas, so the CSS haze shows through
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            dpr={[1, 2]}
          >
            <WormholeScene theme={theme} module={module} ell={ell} />
          </Canvas>
        </div>
      )}

      {/* ── TOP-LEFT: identity + readouts ── */}
      <div className="lab-hud lab-hud-tl">
        <Link className="lab-back" to="/" state={{ from: "lab" }}>
          ← 0x04 · LABS
        </Link>
        <div className="lab-id">0x04.A</div>
        <h1 className="lab-title">Throat Geodesic Observatory</h1>
        <div className="lab-subtitle">mapping proper distance through a Morris–Thorne wormhole</div>
        <div className="lab-hud-divider" />
        {module === "explore" ? <ExploreReadouts /> : <GeometryReadouts ell={ell} />}
      </div>

      {/* ── TOP-RIGHT: module registry ── */}
      <nav className="lab-hud lab-hud-tr" aria-label="Lab modules">
        <div className="lab-hud-label">MODULE REGISTRY</div>
        {MODULES.map((m) => (
          <button
            key={m.id}
            className={`lab-reg-item ${module === m.id ? "active" : ""}`}
            onClick={() => setModule(m.id)}
            aria-pressed={module === m.id}
          >
            <span className="lab-reg-addr">{m.addr}</span>
            <span className="lab-reg-stack">
              <span className="lab-reg-label">{m.label}</span>
              <span className="lab-reg-atmos">{m.atmos}</span>
            </span>
            <span className="lab-reg-marker">{module === m.id ? "◆" : "◇"}</span>
          </button>
        ))}
      </nav>

      {!hasWebGL && (
        <div className="lab-fallback">
          <strong>This lab needs WebGL.</strong>
          <span>Your browser or device doesn't seem to support it, so the 3D wormhole can't be drawn.</span>
        </div>
      )}

      {/* ── module-specific ── */}
      {hasWebGL && module === "geometry" && (
        <>
          <GeometryNotes ell={ell} />
          <EllScrubber ell={ell} setEll={setEll} />
        </>
      )}
      {hasWebGL && module === "explore" && (
        <div className="lab-hud lab-hint">[ drag · orbit ]  [ scroll · zoom ]</div>
      )}

      <div className="lab-stamp">spacetime / labs / 0x04.A</div>

      {/* ── OVERLAYS ── */}
      <div className="lab-crt" />
      <div className="lab-vignette" />
    </div>
  );
}
