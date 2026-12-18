import Link from "next/link";

export default function ConnectionLayout({ children }: { children: React.ReactNode }) {
  return <><Link className="back-link" href="/">← Back to chat</Link>{children}</>;
}
