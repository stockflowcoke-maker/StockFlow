
"use client";

import { useEffect, useState } from "react";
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
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function StatusAlert({
  status,
  message,
}: {
  status: "error" | "success";
  message: string;
}) {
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

export default function UpdatePasswordPage() {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState<"error" | "success" | null>(null);
    const [loading, setLoading] = useState(false);
    
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        if (status === 'success') {
            const timer = setTimeout(() => {
                router.push('/login');
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [status, router]);

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setStatus("error");
            setMessage("Passwords do not match.");
            return;
        }
        setLoading(true);
        setStatus(null);
        setMessage('');

        const { error } = await supabase.auth.updateUser({ password });

        if (error) {
            setStatus("error");
            setMessage(error.message);
        } else {
            setStatus("success");
            setMessage("Password updated successfully! You will be redirected to the login page shortly.");
            await supabase.auth.signOut();
        }
        setLoading(false);
    };

    if (status === 'success') {
        return (
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="text-center">
                    <div className="mx-auto h-12 w-12 text-green-600">
                        <CheckCircle className="h-12 w-12" />
                    </div>
                    <CardTitle className="mt-4 text-2xl font-headline tracking-tight text-green-700">Password Updated</CardTitle>
                    <CardDescription className="mt-2 text-sm">
                        {message}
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
            <CardHeader>
                <CardTitle>Set a New Password</CardTitle>
                <CardDescription>
                    You have been authenticated. Please enter and confirm your new password below.
                </CardDescription>
            </CardHeader>
            <form onSubmit={handleUpdatePassword}>
                <CardContent className="space-y-4">
                    {status === 'error' && <StatusAlert status={status} message={message} />}
                    <div className="space-y-2">
                        <Label htmlFor="password">New Password</Label>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="••••••••"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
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
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? <Loader2 className="animate-spin" /> : "Update Password"}
                    </Button>
                </CardContent>
            </form>
        </Card>
    )
}
