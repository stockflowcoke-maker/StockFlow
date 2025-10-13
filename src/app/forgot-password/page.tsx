
"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { forgotPasswordAction } from "./actions";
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

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : "Send Reset Link"}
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

export default function ForgotPasswordPage() {
  const [state, formAction] = useActionState(forgotPasswordAction, null);

  return (
    <div className="flex min-h-screen flex-col justify-center items-center px-6 py-12 lg:px-8 bg-muted/40">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 text-primary">
                <Package className="h-12 w-12" />
            </div>
          <CardTitle className="mt-6 text-2xl font-headline tracking-tight">Forgot Your Password?</CardTitle>
          <CardDescription className="mt-2 text-sm">
            No problem. Enter your email and we'll send you a link to reset it.
          </CardDescription>
        </CardHeader>
        <form action={formAction}>
          <CardContent className="space-y-6">
            {state && <StatusAlert status={state.status} message={state.message} />}

            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                disabled={state?.status === 'success'}
              />
            </div>
            <div>
              <SubmitButton />
            </div>
          </CardContent>
        </form>
         <CardFooter className="flex justify-center text-sm">
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Back to Login
            </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
