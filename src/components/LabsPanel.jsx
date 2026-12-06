import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { labs } from "../data/portfolio";
import { EASE } from "../lib/math";
import SectionHeader from "./SectionHeader";
import "./LabsPanel.css";

// ════════════════════════════════════════════════════════════════
//  0x04 — LABS
//  A registry of interactive experiments. Each card links out to a
//  standalone lab page (src/labs/...). The card preview is a small
//  2D-canvas sketch of the experiment, so the portfolio never runs
//  a second WebGL context alongside the manifold.
// ════════════════════════════════════════════════════════════════

// ── wormhole preview ──
// Same Morris–Thorne embedding the lab uses:
//   r(ℓ) = sqrt(r0² + ℓ²)          radius of the ring at proper distance ℓ
//   z(ℓ) = r0 · asinh(ℓ / r0)      how far the surface bends up/down
// We rotate it slowly and project it onto the canvas by hand.
const R0 = 1;
const L = 4.5;
const VIOLET = "157, 123, 216";
const AMBER = "255, 176, 0";

function WormholePreview() {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = canvas.clientWidth;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const scale = size / 10.5;
    const tilt = 0.42; // camera elevation, radians

    // 3D point → screen point + depth (for fading the far side)
    const project = (x, y, z, spin) => {
      const xr = x * Math.cos(spin) - z * Math.sin(spin);
      const zr = x * Math.sin(spin) + z * Math.cos(spin);
      const yt = y * Math.cos(tilt) - zr * Math.sin(tilt);
      const depth = y * Math.sin(tilt) + zr * Math.cos(tilt);
      return [cx + xr * scale, cy - yt * scale, depth];
    };

    const pointAt = (theta, ell, spin) => {
      const r = Math.sqrt(R0 * R0 + ell * ell);
      return project(r * Math.cos(theta), R0 * Math.asinh(ell / R0), r * Math.sin(theta), spin);
    };

    // draw a polyline segment by segment so each piece can fade with depth
    const strokePath = (pts, rgb, baseAlpha) => {
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0, d0] = pts[i - 1];
        const [x1, y1, d1] = pts[i];
        const front = ((d0 + d1) / 2 + 5) / 10; // 0 = back, 1 = front
        ctx.strokeStyle = `rgba(${rgb}, ${baseAlpha * (0.25 + 0.75 * front)})`;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
    };

    const RINGS = 14;
    const MERIDIANS = 16;
    const STEPS = 48;
    let raf = 0;

    const draw = (t) => {
      const spin = reduceMotion ? 0.6 : t * 0.00025;
      ctx.clearRect(0, 0, size, size);
      ctx.lineWidth = 1;

      // rings of constant ℓ
      for (let k = 0; k <= RINGS; k++) {
        const ell = -L + (2 * L * k) / RINGS;
        const pts = [];
        for (let s = 0; s <= STEPS; s++) pts.push(pointAt((s / STEPS) * Math.PI * 2, ell, spin));
        strokePath(pts, VIOLET, 0.55);
      }
      // meridians of constant θ
      for (let m = 0; m < MERIDIANS; m++) {
        const theta = (m / MERIDIANS) * Math.PI * 2;
        const pts = [];
        for (let s = 0; s <= STEPS; s++) pts.push(pointAt(theta, -L + (2 * L * s) / STEPS, spin));
        strokePath(pts, VIOLET, 0.4);
      }
      // the throat: ℓ = 0, radius r0, glowing amber
      const throat = [];
      for (let s = 0; s <= STEPS; s++) throat.push(pointAt((s / STEPS) * Math.PI * 2, 0, spin));
      ctx.save();
      ctx.shadowColor = `rgba(${AMBER}, 0.9)`;
      ctx.shadowBlur = 8;
      ctx.lineWidth = 1.6;
      strokePath(throat, AMBER, 1);
      ctx.restore();

      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} className="lab-preview-canvas" aria-hidden="true" />;
}

const PREVIEWS = {
  "/labs/wormhole": WormholePreview,
};

function LabCard({ lab }) {
  const Preview = PREVIEWS[lab.route];
  return (
    <article className="lab-card">
      <div className="lab-preview">
        {Preview && <Preview />}
        <span className="lab-preview-tag">FIG. {lab.id}</span>
      </div>

      <div className="lab-body">
        <div className="lab-meta">
          <span className="lab-id">{lab.id}</span>
          <span className="lab-status">● {lab.status}</span>
        </div>
        <h3 className="lab-card-title">{lab.title}</h3>
        <div className="lab-card-sub">{lab.subtitle}</div>
        <p className="lab-summary">{lab.summary}</p>

        <div className="lab-readouts">
          {lab.readouts.map((r) => (
            <div key={r.label} className="lab-readout">
              <span className="lab-readout-key">{r.label}</span>
              <span className="lab-readout-val">{r.value}</span>
            </div>
          ))}
        </div>

        <div className="lab-stack">{lab.stack.join(" · ")}</div>

        <Link className="lab-enter" to={lab.route}>
          ENTER OBSERVATORY →
        </Link>
      </div>
    </article>
  );
}

export default function LabsPanel({ active }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="section-panel labs-panel"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE.reindex }}
        >
          <SectionHeader index={4} />

          {labs.map((lab) => (
            <LabCard key={lab.id} lab={lab} />
          ))}

          <div className="labs-footer cursor-blink">// next experiment compiling</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
