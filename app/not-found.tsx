import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="module-page">
      <span className="page-kicker">KTR / 404</span>
      <div className="coming-panel">
        <Compass size={28} color="#70e4e8" />
        <h1>That arena doesn&apos;t exist.</h1>
        <p>The page may have moved, or the address may be incorrect. Head back to the platform overview to find your way.</p>
        <div style={{ marginTop: 20 }}>
          <Link href="/" className="button-primary"><ArrowLeft size={15} /> Back to overview</Link>
        </div>
      </div>
    </div>
  );
}