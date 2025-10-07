
"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { signup } from "@/app/signup/actions";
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
import { Package, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import React from "react";
import { useRouter } from "next/navigation";

function SignupButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" aria-disabled={pending}>
      {pending ? "Creating Account..." : "Create Account & Go to Dashboard"}
    </Button>
  );
}

function StatusAlert({
  status,
  message,
}: {
  status: "error" | "success" | null;
  message: string | null;
}) {
  if (!status || !message) return null;

  const isSuccess = status === 'success';

  const alertConfig = {
    error: {
      Icon: AlertCircle,
      bgColor: "bg-destructive/10",
      borderColor: "border-destructive/20",
      textColor: "text-destructive",
    },
    success: {
        Icon: Loader2,
        bgColor: "bg-green-500/10",
        borderColor: "border-green-500/20",
        textColor: "text-green-700",
    }
  }[status];

  if (!alertConfig) return null;

  const { Icon, bgColor, borderColor, textColor } = alertConfig;
  
  return (
    <div
      className={`flex items-start space-x-3 rounded-lg border p-4 text-sm ${bgColor} ${borderColor} ${textColor}`}
    >
      <Icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${isSuccess ? 'animate-spin' : ''}`} />
      <div className="flex-1 space-y-2">
        <p className="font-bold">{message}</p>
         {status === 'success' && (
            <p>You will be redirected shortly.</p>
        )}
      </div>
    </div>
  );
}

export function SignupForm() {
  const [state, formAction] = useActionState(signup, null);
  const router = useRouter();

  useEffect(() => {
    if (state?.status === 'success') {
      // Redirect to the dashboard on successful signup
      router.push('/admin-dashboard');
    }
  }, [state, router]);

  return (
    <div className="flex min-h-full flex-col justify-center items-center px-6 py-12 lg:px-8">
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
            <CardContent className="space-y-6">
              {state && <StatusAlert status={state.status} message={state.message} />}

                <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    required
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="businessName">Business Name</Label>
                    <Input
                    id="businessName"
                    name="businessName"
                    type="text"
                    placeholder="Enter your business name"
                    required
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    placeholder="+254708889016"
                    required
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="email">Email address</Label>
                    <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    required
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Create a password"
                    required
                    />
                </div>

              <div>
                <SignupButton />
              </div>
            </CardContent>
          </form>

            <CardFooter className="flex flex-col items-center justify-center text-sm space-y-4">
                <p className="text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                    Login Here
                </Link>
                </p>
            </CardFooter>
        </Card>
    </div>
  );
}
