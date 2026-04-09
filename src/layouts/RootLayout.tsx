import { type ReactElement } from 'react';

import Footer from '@/layouts/parts/Footer';
import Header from '@/layouts/parts/Header';
import Website from '@/layouts/Website';
import LanguagePopup from '@/components/LanguagePopup';
import MobileNav from '@/components/MobileNav';

interface RootLayoutProps {
  children: ReactElement;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <Website>
      <LanguagePopup />
      <Header />
      <div className="pb-16 md:pb-0">
        {children}
      </div>
      <Footer />
      <MobileNav />
    </Website>
  );
}
