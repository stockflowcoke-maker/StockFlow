import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SignupPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="text-center max-w-md">
        <h1 className="text-3xl font-bold font-headline mb-4">Register an Account</h1>
        <p className="text-muted-foreground mb-8">
          The signup page is not yet implemented. Please check back later or go back to login.
        </p>
        <Button asChild>
          <Link href="/login">Back to Login</Link>
        </Button>
      </div>
    </div>
  );
}
