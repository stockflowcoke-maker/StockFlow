'use client';

import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, BarChart, Bot, Cloudy, Eye, Package, WifiOff } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

// Custom hook to replace react-intersection-observer
const useInView = (options: IntersectionObserverInit = {}) => {
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
      }
    }, options);

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [options]);

  return { ref, inView };
};


export default function LandingPage() {
  const { ref: heroRef, inView: heroInView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const { ref: stepsRef, inView: stepsInView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const { ref: featuresRef, inView: featuresInView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const { ref: ctaRef, inView: ctaInView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      <main className="flex-1">
        {/* Hero Section */}
        <section 
          ref={heroRef}
          className="w-full py-20 md:py-32 lg:py-40 bg-gradient-to-br from-background to-muted/50"
        >
          <div className={cn("container px-4 md:px-6 text-center transition-all duration-1000 ease-out", heroInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
            <div className="max-w-4xl mx-auto">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm text-secondary-foreground font-semibold mb-4 shadow-sm">
                    Built for Kenyan Businesses.
                </div>
              <h1 className="text-4xl font-extrabold tracking-tighter sm:text-5xl md:text-6xl font-headline bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                Take Control of Your Shop, From Stock to Sales.
              </h1>
              <p className="mt-4 text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto">
                StockFlow is a powerful, easy-to-use tool for retailers to track inventory, manage sales, and increase profits. It even works offline.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                <Button asChild size="lg" className="shadow-lg">
                  <Link href="/signup">Start Your 1-Month Free Trial</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="shadow-sm">
                  <Link href="/login">Login to Your Dashboard</Link>
                </Button>
              </div>
                <div className="mt-6 text-sm text-muted-foreground">
                    Powered by <a href="https://www.theeentity.co.ke/" target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-primary">Thee Entity</a>
                </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" ref={stepsRef} className="w-full py-12 md:py-24 lg:py-32 bg-background">
            <div className="container px-4 md:px-6">
                 <div className={cn("flex flex-col items-center justify-center space-y-4 text-center mb-16 transition-all duration-1000 ease-out", stepsInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Get Started in 3 Simple Steps</h2>
                    <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
                        StockFlow is designed to be incredibly easy. Here’s how you get started.
                    </p>
                </div>

                <div className="grid gap-12 md:grid-cols-3">
                    {/* Step 1 */}
                    <div className={cn("flex flex-col items-center text-center transition-all duration-1000 ease-out delay-100", stepsInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
                        <div className="mb-4 rounded-full bg-primary text-primary-foreground h-12 w-12 flex items-center justify-center text-xl font-bold shadow-lg">1</div>
                        <h3 className="text-2xl font-bold mb-2">Add Your Products</h3>
                        <p className="text-muted-foreground mb-4">Quickly add all your items with their buying and selling prices. You can use a barcode scanner to make it even faster.</p>
                        <Card className="overflow-hidden shadow-xl transition-transform hover:scale-105">
                           <Image 
                                data-ai-hint="dashboard screenshot"
                                src="https://picsum.photos/seed/sf-step1/600/400"
                                width={600}
                                height={400}
                                alt="Screenshot of adding a product in StockFlow"
                                className="w-full"
                           />
                        </Card>
                    </div>
                     {/* Step 2 */}
                    <div className={cn("flex flex-col items-center text-center transition-all duration-1000 ease-out delay-200", stepsInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
                        <div className="mb-4 rounded-full bg-primary text-primary-foreground h-12 w-12 flex items-center justify-center text-xl font-bold shadow-lg">2</div>
                        <h3 className="text-2xl font-bold mb-2">Record Your Sales</h3>
                        <p className="text-muted-foreground mb-4">Use our simple Point of Sale (POS) screen to record sales. Stock levels update automatically with every sale.</p>
                         <Card className="overflow-hidden shadow-xl transition-transform hover:scale-105">
                           <Image 
                                data-ai-hint="sales interface"
                                src="https://picsum.photos/seed/sf-step2/600/400"
                                width={600}
                                height={400}
                                alt="Screenshot of the Point of Sale interface"
                                className="w-full"
                           />
                        </Card>
                    </div>
                     {/* Step 3 */}
                    <div className={cn("flex flex-col items-center text-center transition-all duration-1000 ease-out delay-300", stepsInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
                        <div className="mb-4 rounded-full bg-primary text-primary-foreground h-12 w-12 flex items-center justify-center text-xl font-bold shadow-lg">3</div>
                        <h3 className="text-2xl font-bold mb-2">See Your Reports</h3>
                        <p className="text-muted-foreground mb-4">Instantly see your daily sales, top-selling items, and profit reports on your dashboard. Make smarter business decisions.</p>
                         <Card className="overflow-hidden shadow-xl transition-transform hover:scale-105">
                           <Image 
                                data-ai-hint="analytics dashboard"
                                src="https://picsum.photos/seed/sf-step3/600/400"
                                width={600}
                                height={400}
                                alt="Screenshot of the reports dashboard"
                                className="w-full"
                           />
                        </Card>
                    </div>
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section id="features" ref={featuresRef} className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
          <div className="container px-4 md:px-6">
            <div className={cn("flex flex-col items-center justify-center space-y-4 text-center transition-all duration-1000 ease-out", featuresInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-secondary px-3 py-1 text-sm text-secondary-foreground font-semibold shadow-sm">
                  Unique Features
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Everything You Need to Grow Your Business</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  StockFlow is packed with powerful features designed for the real-world needs of your business.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 mt-12">
              <div className={cn("transition-all duration-1000 ease-out delay-100", featuresInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
                <Card className="h-full shadow-md hover:shadow-xl transition-shadow">
                    <CardHeader className="flex flex-row items-start gap-4">
                       <div className="p-3 rounded-full bg-primary/10">
                         <Package className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle>Smart Inventory</CardTitle>
                        <p className="text-sm text-muted-foreground">Get alerts when items are running low so you never miss a sale.</p>
                      </div>
                    </CardHeader>
                </Card>
              </div>
              <div className={cn("transition-all duration-1000 ease-out delay-200", featuresInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
               <Card className="h-full shadow-md hover:shadow-xl transition-shadow">
                <CardHeader className="flex flex-row items-start gap-4">
                  <div className="p-3 rounded-full bg-primary/10">
                     <BarChart className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Clear Reports</CardTitle>
                    <p className="text-sm text-muted-foreground">Instantly see your daily profit, total sales, and best-selling products.</p>
                  </div>
                </CardHeader>
              </Card>
              </div>
              <div className={cn("transition-all duration-1000 ease-out delay-300", featuresInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
               <Card className="h-full shadow-md hover:shadow-xl transition-shadow">
                <CardHeader className="flex flex-row items-start gap-4">
                   <div className="p-3 rounded-full bg-primary/10">
                     <WifiOff className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Works Offline</CardTitle>
                    <p className="text-sm text-muted-foreground">Keep making sales even when the internet is down. Everything syncs when you're back online.</p>
                  </div>
                </CardHeader>
              </Card>
              </div>
              <div className={cn("transition-all duration-1000 ease-out delay-400", featuresInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
              <Card className="h-full shadow-md hover:shadow-xl transition-shadow">
                <CardHeader className="flex flex-row items-start gap-4">
                   <div className="p-3 rounded-full bg-primary/10">
                     <Eye className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Staff Accounts</CardTitle>
                    <p className="text-sm text-muted-foreground">Create logins for your staff and control what they can see and do, helping reduce theft.</p>
                  </div>
                </CardHeader>
              </Card>
              </div>
              <div className={cn("transition-all duration-1000 ease-out delay-500", featuresInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
              <Card className="h-full shadow-md hover:shadow-xl transition-shadow">
                <CardHeader className="flex flex-row items-start gap-4">
                   <div className="p-3 rounded-full bg-primary/10">
                     <Bot className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>AI Business Helper</CardTitle>
                    <p className="text-sm text-muted-foreground">Ask questions like "What are my top products?" and get instant answers from your AI assistant.</p>
                  </div>
                </CardHeader>
              </Card>
              </div>
              <div className={cn("transition-all duration-1000 ease-out delay-600", featuresInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
               <Card className="h-full shadow-md hover:shadow-xl transition-shadow">
                <CardHeader className="flex flex-row items-start gap-4">
                   <div className="p-3 rounded-full bg-primary/10">
                     <Cloudy className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Safe Cloud Backup</CardTitle>
                    <p className="text-sm text-muted-foreground">Your business data is safely and securely backed up to the cloud. Never worry about losing your records.</p>
                  </div>
                </CardHeader>
              </Card>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section ref={ctaRef} className="w-full py-12 md:py-24 lg:py-32">
          <div className={cn("container grid items-center justify-center gap-4 px-4 text-center md:px-6 transition-all duration-1000 ease-out", ctaInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10")}>
            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight font-headline">
                Ready to Grow Your Business?
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Start your free one-month trial today. No credit card required. See for yourself how StockFlow can change your business.
              </p>
            </div>
            <div className="mx-auto w-full max-w-sm space-y-2">
              <Button asChild size="lg" className="shadow-lg">
                <Link href="/signup">
                  Claim Your Free Month <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 StockFlow. Powered by <a href="https://www.theeentity.co.ke/" target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-primary">Thee Entity</a>.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4">
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4">
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
