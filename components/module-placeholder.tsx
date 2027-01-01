import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CircleDashed } from "lucide-react";

type Props = { eyebrow: string; title: string; description: string; status: string; details: string[] };

export function ModulePlaceholder({ eyebrow, title, description, status, details }: Props) {
  return (
    <div className="module-page">
      <div className="module-topline"><span className="page-kicker">{eyebrow}</span><Link href="/" className="button-secondary"><ArrowLeft size={14} /> Overview</Link></div>
      <h1>{title}</h1><p className="module-intro">{description}</p>
      <section className="coming-panel"><span className="coming-label"><CircleDashed size={13} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} /> {status}</span><h2>This workspace is being built.</h2><p>The navigation and product structure are in place. This module will be connected to authenticated, database-backed workflows in its implementation phase. No sample records or simulated activity are shown as real platform data.</p><div className="coming-meta">{details.map((detail) => <span className="meta-chip" key={detail}>{detail}</span>)}</div></section>
    </div>
  );
}