
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { resetPasswordAction } from "./actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AlertCircle, CheckCircle, Loader2, Package } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : "Verify & Reset Password"}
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

  const isError = status === "error";

  return (
    <div
      className={`flex items-start space-x-3 rounded-lg border p-4 text-sm ${
        isError ? "bg-destructive/10 border-destructive/20 text-destructive" : "bg-green-100 border-green-200 text-green-800"
      }`}
    >
      {isError ? <AlertCircle className="h-5 w-5 flex-shrink-0" /> : <CheckCircle className="h-5 w-5 flex-shrink-0" />}
      <div className="flex-1 space-y-1">
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
}

function ResetPasswordForm() {
  const [state, formAction] = useActionState(resetPasswordAction, null);
  const searchParams = useSearchParams();
  const email = searchParams.get("email");

  if (!email) {
    return (
       <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
                <CardTitle className="text-destructive">Something went wrong</CardTitle>
                <CardDescription>
                    No email was provided. Please start the password reset process again.
                </CardDescription>
            </CardHeader>
            <CardFooter className="flex justify-center">
                <Button asChild>
                    <Link href="/forgot-password">Request New Code</Link>
                </Button>
            </CardFooter>
       </Card>
    )
  }

  if (state?.status === 'success') {
     return (
       <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
                 <div className="mx-auto h-12 w-12 text-green-600">
                    <CheckCircle className="h-12 w-12" />
                </div>
                <CardTitle className="mt-4 text-2xl font-headline tracking-tight text-green-700">Password Reset Successfully</CardTitle>
                <CardDescription className="mt-2 text-sm">
                    You can now log in with your new password.
                </CardDescription>
            </CardHeader>
            <CardFooter className="flex justify-center">
                <Button asChild>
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
          <CardTitle className="mt-6 text-2xl font-headline tracking-tight">Check Your Email</CardTitle>
          <CardDescription className="mt-2 text-sm">
            We've sent a 6-digit code to {email}. Enter it below to reset your password.
          </CardDescription>
        </CardHeader>
        <form action={formAction}>
          <CardContent className="space-y-6">
            <input type="hidden" name="email" value={email} />
            {state?.status === 'error' && <StatusAlert status={state.status} message={state.message} />}

            <div className="space-y-2">
              <Label htmlFor="token">One-Time Password (OTP)</Label>
              <Input
                id="token"
                name="token"
                type="text"
                placeholder="123456"
                required
              />
            </div>
            <hr />
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                required
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="••••••••"
                required
              />
            </div>
            <div>
              <SubmitButton />
            </div>
          </CardContent>
           <CardFooter className="flex justify-center text-sm">
              <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
                Request a new code
              </Link>
          </CardFooter>
        </form>
      </Card>
  )
}

export default function ResetPasswordPage() {
    return (
        <div className="flex min-h-screen flex-col justify-center items-center px-6 py-12 lg:px-8 bg-muted/40">
           <Suspense fallback={<div>Loading...</div>}>
                <ResetPasswordForm />
            </Suspense>
        </div>
    )
}
