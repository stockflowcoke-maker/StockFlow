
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
      {pending ? <Loader2 className="animate-spin" /> : "Reset Password"}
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
  const code = searchParams.get("code");

  if (!code) {
    return (
       <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
                <CardTitle className="text-destructive">Invalid Link</CardTitle>
                <CardDescription>
                    The password reset link is missing or invalid. Please request a new one.
                </CardDescription>
            </CardHeader>
            <CardFooter className="flex justify-center">
                <Button asChild>
                    <Link href="/forgot-password">Request New Link</Link>
                </Button>
            </CardFooter>
       </Card>
    )
  }

  if (state?.status === 'success') {
     return (
       <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
                <CardTitle className="text-green-700">Password Reset Successfully</CardTitle>
                <CardDescription>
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
          <CardTitle className="mt-6 text-2xl font-headline tracking-tight">Create a New Password</CardTitle>
          <CardDescription className="mt-2 text-sm">
            Enter a strong, new password for your account.
          </CardDescription>
        </CardHeader>
        <form action={formAction}>
          <CardContent className="space-y-6">
            <input type="hidden" name="code" value={code} />
            {state?.status === 'error' && <StatusAlert status={state.status} message={state.message} />}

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
