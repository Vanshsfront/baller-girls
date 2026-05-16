import { Sora, Inter } from 'next/font/google';
import './globals.css';
import SmoothScroll from './components/SmoothScroll';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Modern geometric display - confident, premium, professional.
const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

// Clean grotesque body.
const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata = {
  title: 'Baller Girls - WeBall Sports Festival Series',
  description:
    "India's first women-led, creator-driven sports festival series. Live matches, music, food, and community - where sport becomes lifestyle.",
};

export const viewport = {
  themeColor: '#F8EFEA',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sora.variable} ${inter.variable}`}>
      <body>
        <SmoothScroll />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
