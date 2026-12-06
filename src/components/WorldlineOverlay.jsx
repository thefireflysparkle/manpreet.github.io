import { motion, AnimatePresence } from "framer-motion";
import { worldline, events } from "../data/portfolio";
import { EASE } from "../lib/math";
import SectionHeader from "./SectionHeader";
import "./WorldlineOverlay.css";

// ════════════════════════════════════════════════════════════════
//  WorldlineOverlay — 0x02 EXPERIENCE
//  Same centred column as every other section:
//    header        address line + one-line intro
//    worldline     single-column timeline on a vertical spine.
//                  Full-time roles sit on the white main line;
//                  independent work branches onto the green line.
//    recognition   awards as a compact strip, like the 0x00 specs
//  The 3D background still does its thing behind this overlay.
// ════════════════════════════════════════════════════════════════

export default function WorldlineOverlay({ active }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="section-panel worldline-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE.reindex }}
        >
          <SectionHeader index={2} className="wlo-header" />

          {/* ── the worldline ── */}
          <div className="wlo-timeline" data-scrollable>
            <div className="wlo-track">
              <div className="wlo-spine" />
              <motion.div
                className="wlo-pulse"
                animate={{ top: ["0%", "100%"] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              />

              {worldline.map((e, i) => (
                <motion.div
                  key={e.role + e.t}
                  className={`wlo-event ${e.branch === "concurrent" ? "wlo-branch" : ""}`}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 + i * 0.08, ease: EASE.transform }}
                >
                  <span className="wlo-event-marker" />
                  <div className="wlo-event-period">{e.period}</div>
                  <div className="wlo-event-role">{e.role}</div>
                  <div className="wlo-event-org">{e.org}</div>
                  <div className="wlo-event-desc">{e.event}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ── recognition strip ── */}
          <div className="wlo-awards">
            {events.map((ev) => (
              <div key={ev.label} className="wlo-award">
                <span className="wlo-award-year">{ev.year}</span>
                <span className="wlo-award-label">{ev.label}</span>
                <span className="wlo-award-note">{ev.note}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
