import Link from "next/link";
import ModeSwitch from "@/components/ModeSwitch";

/** Top bar + main column shared by every page of the plain site. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            Basil Boh
          </Link>
          <ModeSwitch />
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
