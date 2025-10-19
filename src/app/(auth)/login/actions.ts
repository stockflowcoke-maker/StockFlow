
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { z } from "zod";

type State = {
  status: "error" | "success";
  message: string;
} | null;

const schema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export async function login(
  prevState: State,
  formData: FormData
): Promise<State> {
  const supabase = createClient();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, password } = parsed.data;

  // 1. Authenticate with password
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error("Login error:", error.message);
    // Check if the error is due to an unconfirmed email
    if (error.message.includes("Email not confirmed")) {
        return {
            status: "error",
            message: "Your email is not confirmed. Please check your inbox for the confirmation link.",
        }
    }
    return {
      status: "error",
      message: error.message, // Return the specific error message from Supabase
    };
  }
  
  if (!data.user) {
    return {
      status: "error",
      message: "An unknown authentication error occurred.",
    };
  }


  // Fetch the user's profile to check their role and status for redirection.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", data.user.id)
    .single();

  // Handle cases where the account is not active or approved
  if (profile?.status === 'pending') {
    await supabase.auth.signOut();
    return { status: 'error', message: 'Your account is pending approval. You will be notified once it is reviewed.' };
  }
  if (profile?.status === 'rejected') {
    await supabase.auth.signOut();
    return { status: 'error', message: 'Your account has been suspended. Please contact support.' };
  }

  // Redirect based on the user's role
  switch (profile?.role) {
    case 'admin':
      redirect('/admin-dashboard');
    case 'super_admin':
      redirect('/super-admin-dashboard');
    case 'staff':
    case 'cashier':
    case 'stock_manager':
        redirect('/staff-dashboard');
    default:
        // If role is unknown or profile is missing, sign out and show an error.
        await supabase.auth.signOut();
        return { status: 'error', message: 'Login successful, but your user role is not configured correctly. Please contact support.'};
  }
}
