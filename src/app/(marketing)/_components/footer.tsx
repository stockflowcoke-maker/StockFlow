
import { Package } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <Package className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg font-headline">StockFlow</span>
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">© 2025 StockFlow. All rights reserved.</p>
            <p className="mt-2 text-sm text-muted-foreground">Proudly made in Kenya 🇰🇪</p>
          </div>
          <div>
            <h4 className="font-semibold">Product</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href="#how-it-works" className="text-muted-foreground hover:text-primary">How It Works</Link></li>
              <li><Link href="#pricing" className="text-muted-foreground hover:text-primary">Pricing</Link></li>
              <li><Link href="/signup" className="text-muted-foreground hover:text-primary">Start Free Trial</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold">Company</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href="#contact" className="text-muted-foreground hover:text-primary">Contact Us</Link></li>
              <li><Link href="/terms" className="text-muted-foreground hover:text-primary">Terms & Conditions</Link></li>
               <li><Link href="/privacy" className="text-muted-foreground hover:text-primary">Privacy Policy</Link></li>
              <li><Link href="/cookies" className="text-muted-foreground hover:text-primary">Cookie Policy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold">Connect</h4>
            <ul className="mt-4 space-y-2 text-sm">
              <li><a href="mailto:support@stockflow.co.ke" className="text-muted-foreground hover:text-primary">support@stockflow.co.ke</a></li>
              <li><span className="text-muted-foreground">WhatsApp: +254 712 345 678</span></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
