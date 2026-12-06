import { sections } from "../data/portfolio";
import "./SectionHeader.css";

// ════════════════════════════════════════════════════════════════
//  SectionHeader
//  One heading style for every section:
//    SECTION 0x0N · LABEL · ATMOS   address line (SectionAddress)
//    Title.                         optional bold heading
//    One plain sentence.            optional intro
//  Text comes from `sections` in data/portfolio.js, so copy edits
//  happen in one place.
//
//  The address line is built from separate segments so it can become
//  a clickable breadcrumb later without changing any section.
// ════════════════════════════════════════════════════════════════

export function SectionAddress({ index, className = "" }) {
  const s = sections[index];
  if (!s) return null;
  return (
    <div className={`sec-addr mono-label ${className}`}>
      <span className="sec-addr-root">SECTION {s.addr}</span>
      <span className="sec-addr-sep">·</span>
      <span className="sec-addr-label">{s.label}</span>
      <span className="sec-addr-sep">·</span>
      <span className="sec-addr-atmos">{s.atmos}</span>
    </div>
  );
}

export default function SectionHeader({ index, className = "" }) {
  const s = sections[index];
  if (!s) return null;
  return (
    <header className={`sec-header ${className}`}>
      <SectionAddress index={index} />
      {s.title && <h2 className="sec-title">{s.title}</h2>}
      {s.intro && <p className="sec-intro">{s.intro}</p>}
    </header>
  );
}
