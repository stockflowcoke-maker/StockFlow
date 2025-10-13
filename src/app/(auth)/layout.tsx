
import { Package } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-4 py-12">
        <div className="mx-auto w-full max-w-md">
            <div className="mb-6 flex justify-center">
                <Link href="/" className="flex items-center gap-2 text-foreground">
                    <Package className="h-8 w-8 text-primary" />
                    <span className="text-2xl font-bold font-headline">StockFlow</span>
                </Link>
            </div>
            {children}
        </div>
    </div>
  );
}
