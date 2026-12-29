'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';

const STANDALONE_ROUTES = ['/portal', '/login', '/get-started', '/download', '/admin', '/dealer-upload'];

export default function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
    // The new landing page (/) ships with its own header/footer from the
    // stakeholder design. The previous landing page lives on at /v1 and,
    // like every other page, uses the shared Navbar/Footer.
    const isStandalone =
        pathname === '/' ||
        STANDALONE_ROUTES.some((r) => pathname === r || pathname.startsWith(r + '/'));

  if (isStandalone) {
    return <>{children}</>;
  }

  return (
    <>
      <div className="grid-bg" />
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
