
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
  const isDashboard = (children as React.ReactElement)?.props?.childProp?.segment === 'admin-dashboard' 
    || (children as React.ReactElement)?.props?.childProp?.segment === 'staff-dashboard'
    || (children as React.ReactElement)?.props?.childProp?.segment === 'super-admin-dashboard'
    || (children as React.ReactElement)?.props?.childProp?.segment === 'login'
    || (children as React.ReactElement)?.props?.childProp?.segment === 'signup'
    || (children as React.ReactElement)?.props?.childProp?.segment === 'staff-login'
    || (children as React.ReactElement)?.props?.childProp?.segment === 'forgot-password'
    || (children as React.ReactElement)?.props?.childProp?.segment === 'reset-password';


  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} h-full scroll-smooth`}>
      <body className="font-body antialiased h-full bg-background flex flex-col">
        {!isDashboard && <Header />}
        <main className="flex-1 flex flex-col">
            {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
