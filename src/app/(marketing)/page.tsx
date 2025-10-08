
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Bot, Zap, Phone, BarChart, Bell, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative pt-20 pb-20 md:pt-32 md:pb-24 text-center bg-gray-50">
         <div 
            className="absolute inset-0 bg-cover bg-center opacity-10" 
            style={{backgroundImage: "url('https://images.unsplash.com/photo-1586780718709-abb95c290159?q=80&w=2070&auto=format&fit=crop')"}}
        ></div>
        <div className="container mx-auto px-4 relative">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-headline">
            Smart Inventory Tracking for Kenyan Businesses.
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
            Track your stock, get real-time alerts, and let AI predict what to order next — all in one simple dashboard.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button asChild size="lg" className="font-bold">
              <Link href="/signup">Start Free Trial</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="font-bold">
              <Link href="#how-it-works">See How It Works</Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">*No card required. 1-week free trial.*</p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            🇰🇪 Built for Kenyan businesses.
          </div>
        </div>
      </section>

      {/* System Preview Section */}
      <section id="preview" className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center">A Glimpse Into Your New Dashboard</h2>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <Image src="https://picsum.photos/seed/dash/600/400" alt="Dashboard Overview" width={600} height={400} className="rounded-lg shadow-lg mb-4" data-ai-hint="dashboard overview"/>
              <h3 className="font-semibold">Dashboard Overview</h3>
            </div>
             <div className="text-center">
              <Image src="https://picsum.photos/seed/products/600/400" alt="Product List" width={600} height={400} className="rounded-lg shadow-lg mb-4" data-ai-hint="product list"/>
              <h3 className="font-semibold">Clean Product List</h3>
            </div>
             <div className="text-center">
              <Image src="https://picsum.photos/seed/alerts/600/400" alt="Low Stock Alerts" width={600} height={400} className="rounded-lg shadow-lg mb-4" data-ai-hint="stock alerts"/>
              <h3 className="font-semibold">Instant Low Stock Alerts</h3>
            </div>
             <div className="text-center">
              <Image src="https://picsum.photos/seed/suppliers/600/400" alt="Supplier Contacts" width={600} height={400} className="rounded-lg shadow-lg mb-4" data-ai-hint="supplier contacts"/>
              <h3 className="font-semibold">Easy Supplier Management</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Unique Features Section */}
      <section id="features" className="py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Why Choose StockFlow?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mt-2">Everything you need to move from messy spreadsheets to automated control.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="flex gap-4">
                <Bell className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Automatic Low Stock Alerts</h3>
                    <p className="text-muted-foreground">Never run out of stock again. Get notified instantly when items are running low.</p>
                </div>
            </div>
            <div className="flex gap-4">
                <Bot className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">AI-Powered Predictions</h3>
                    <p className="text-muted-foreground">Our smart assistant predicts what you'll need next based on sales history.</p>
                </div>
            </div>
             <div className="flex gap-4">
                <Users className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Supplier Contact Integration</h3>
                    <p className="text-muted-foreground">Instantly contact your supplier when inventory is low, right from the dashboard.</p>
                </div>
            </div>
            <div className="flex gap-4">
                <BarChart className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Simple, Powerful Reports</h3>
                    <p className="text-muted-foreground">View your top-selling products and total stock value at a glance.</p>
                </div>
            </div>
             <div className="flex gap-4">
                <Zap className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Works Anywhere</h3>
                    <p className="text-muted-foreground">Cloud-based and mobile-friendly, so you can manage your business on the go.</p>
                </div>
            </div>
             <div className="flex gap-4">
                <CheckCircle className="h-8 w-8 text-primary shrink-0 mt-1" />
                <div>
                    <h3 className="font-bold text-lg">Secure & Reliable</h3>
                    <p className="text-muted-foreground">Your data is safe with us, hosted on secure cloud servers.</p>
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold">Get Started in 3 Simple Steps</h2>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground mx-auto font-bold text-2xl">1</div>
              <h3 className="mt-4 text-lg font-semibold">Sign Up</h3>
              <p className="text-muted-foreground">Create your free account in less than 2 minutes.</p>
            </div>
            <div>
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground mx-auto font-bold text-2xl">2</div>
              <h3 className="mt-4 text-lg font-semibold">Add Your Products</h3>
              <p className="text-muted-foreground">Easily enter or import your inventory items.</p>
            </div>
            <div>
              <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground mx-auto font-bold text-2xl">3</div>
              <h3 className="mt-4 text-lg font-semibold">Track & Automate</h3>
              <p className="text-muted-foreground">Get real-time updates and let the system do the work.</p>
            </div>
          </div>
          <div className="mt-12">
            <Button asChild size="lg" className="font-bold">
              <Link href="/signup">Start Free Trial Now</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 md:py-24 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center">Simple Pricing for Your Business</h2>
          <p className="text-muted-foreground text-center max-w-xl mx-auto mt-2">All plans include a 1-week free trial. Cancel anytime.</p>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Starter</CardTitle>
                <CardDescription>For businesses getting started with inventory management.</CardDescription>
                <p className="text-4xl font-bold pt-4">Ksh 4,000<span className="text-lg font-medium text-muted-foreground">/month</span></p>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> Basic inventory tracking</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> Low stock alerts</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> Email support</li>
                </ul>
                <Button className="w-full" variant="outline">Choose Starter</Button>
              </CardContent>
            </Card>
            <Card className="border-primary border-2 relative">
                <div className="absolute -top-4 right-4 bg-primary text-primary-foreground px-3 py-1 text-sm font-bold rounded-full">Most Popular</div>
              <CardHeader>
                <CardTitle>Pro</CardTitle>
                <CardDescription>For businesses that want to automate and grow.</CardDescription>
                <p className="text-4xl font-bold pt-4">Ksh 10,000<span className="text-lg font-medium text-muted-foreground">/month</span></p>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 font-semibold"><CheckCircle className="h-5 w-5 text-green-500" /> Everything in Starter</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> AI-Powered Predictions</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> Supplier Contact Integration</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> Advanced Reports</li>
                  <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /> Priority Phone & WhatsApp support</li>
                </ul>
                <Button className="w-full">Choose Pro</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold">Get In Touch</h2>
              <p className="text-muted-foreground mt-2">Have a question or need support? We're here to help.</p>
              <div className="mt-8 space-y-4">
                <p className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-primary"/> Support Email: <a href="mailto:support@stockflow.co.ke" className="font-semibold hover:underline">support@stockflow.co.ke</a></p>
                <p className="flex items-center gap-2"><Phone className="h-5 w-5 text-primary"/> WhatsApp: <span className="font-semibold">+254 712 345 678</span></p>
                <p className="font-semibold">Based in Kenya – Serving Kenyan businesses nationwide.</p>
              </div>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Send us a Message</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="Your Name" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="email">Email / Phone</Label>
                        <Input id="email" placeholder="you@example.com" />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea id="message" placeholder="How can we help you?" />
                    </div>
                    <Button className="w-full">Send Message</Button>
                </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
