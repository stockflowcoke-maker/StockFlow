
"use client"

import SignupForm from "@/components/auth/signup-form";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SignupPageContent() {
  const searchParams = useSearchParams();
  const successMessage = searchParams.get('message');

  return (
    <main className="p-4 flex justify-center items-center min-h-screen bg-gray-50">
      <SignupForm successMessage={successMessage} />
    </main>
  );
}


export default function SignupPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SignupPageContent />
    </Suspense>
  )
}
