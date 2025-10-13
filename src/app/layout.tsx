
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { Inter, Poppins } from 'next/font/google';
import { Header } from './header';


const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const poppins = Poppins({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-poppins',
  weight: ['400', '600', '700', '800'],
});


export const metadata: Metadata = {
  title: 'StockFlow - Smart Inventory Management for Kenyan Businesses',
  description: 'The simplest way for Kenyan businesses to track inventory, manage sales, and increase profits. Works online and offline.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // A helper to determine if the current route is within a dashboard or auth flow.
  // This is a bit of a workaround for Next.js layout structures.
  const isSpecialRoute = (children as React.ReactElement)?.props?.childProp?.segment?.startsWith('(') ||
    ['admin-dashboard', 'staff-dashboard', 'super-admin-dashboard'].includes(
      (children as React.ReactElement)?.props?.childProp?.segment
    );
  
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} h-full scroll-smooth`}>
      <body className="font-body antialiased h-full bg-background flex flex-col">
        {/* Only show the main marketing header if it's NOT a special route */}
        {!isSpecialRoute && <Header />}
        <main className="flex-1 flex flex-col">
            {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
