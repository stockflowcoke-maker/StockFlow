
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { signupAction } from "@/app/signup/actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Package, Loader2, AlertCircle, CheckCircle } from "lucide-react";

function SignupButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : "Create Account"}
    </Button>
  );
}

function StatusAlert({
  message,
  status,
}: {
  message: string | null;
  status: "error" | "success" | null;
}) {
  if (!message || !status) return null;

  const isError = status === 'error';
  const isSuccess = status === 'success';

  return (
    <div
      className={`flex items-start space-x-3 rounded-lg border p-4 text-sm ${
        isError ? "bg-destructive/10 border-destructive/20 text-destructive" 
                : "bg-green-100 border-green-200 text-green-800"
      }`}
    >
      {isError && <AlertCircle className="h-5 w-5 flex-shrink-0" />}
      {isSuccess && <CheckCircle className="h-5 w-5 flex-shrink-0" />}
      <div className="flex-1 space-y-1">
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
}

export default function SignupForm({ successMessage }: { successMessage?: string | null }) {
  const [state, formAction] = useActionState(signupAction, null);

  // If the form submission was successful, show the success state
  if (state?.status === 'success') {
     return (
        <Card className="w-full max-w-md shadow-lg">
           <CardHeader className="text-center">
              <div className="mx-auto h-12 w-12 text-green-600">
                  <CheckCircle className="h-12 w-12" />
              </div>
              <CardTitle className="mt-4 text-2xl font-headline tracking-tight text-green-700">Check Your Email</CardTitle>
              <CardDescription className="mt-2 text-sm">
                  {state.message}
              </CardDescription>
          </CardHeader>
           <CardFooter className="flex justify-center">
                <Button asChild variant="outline">
                    <Link href="/login">Back to Login</Link>
                </Button>
            </CardFooter>
        </Card>
     )
  }

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto h-12 w-12 text-primary">
          <Package className="h-12 w-12" />
        </div>
        <CardTitle className="mt-6 text-2xl font-headline tracking-tight">
          Create Your StockFlow Account
        </CardTitle>
        <CardDescription className="mt-2 text-sm">
          Get instant access to your dashboard.
        </CardDescription>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-4">
            {state?.status === 'error' && <StatusAlert status={state.status} message={state.message} />}
            <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" name="fullName" placeholder="John Doe" required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="businessName">Business Name</Label>
                <Input id="businessName" name="businessName" placeholder="My Awesome Store" required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input id="phoneNumber" name="phoneNumber" type="tel" placeholder="+254 712 345 678" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" name="email" type="email" placeholder="you@example.com" required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" placeholder="••••••••" required />
            </div>
            <SignupButton />
        </CardContent>
        <CardFooter>
            <p className="text-center text-sm text-muted-foreground w-full">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Login
              </Link>
            </p>
        </CardFooter>
      </form>
    </Card>
  );
}
