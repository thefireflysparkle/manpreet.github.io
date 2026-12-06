import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Portfolio from "./Portfolio";

// ════════════════════════════════════════════════════════════════
//  App — router only.
//    "/"              → the portfolio (unchanged, see Portfolio.jsx)
//    "/labs/wormhole" → the Wormhole Lab (src/labs/wormhole/)
//
//  basename: vite.config.js sets base to "/manpreet.github.io/", so
//  every route lives under that prefix. import.meta.env.BASE_URL is
//  that same value, so dev and the GitHub Pages build stay in sync.
//
//  The lab is lazy-loaded: its code is split into its own chunk and
//  only downloaded when someone visits the lab. The portfolio's
//  bundle and load behaviour are unaffected.
// ════════════════════════════════════════════════════════════════

const WormholeLab = lazy(() => import("./labs/wormhole/WormholeLab"));

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Portfolio />} />
        <Route
          path="/labs/wormhole"
          element={
            <Suspense fallback={null}>
              <WormholeLab />
            </Suspense>
          }
        />
        {/* Unknown paths fall back to the portfolio, as they did before routing existed. */}
        <Route path="*" element={<Portfolio />} />
      </Routes>
    </BrowserRouter>
  );
}
