"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from 'next/headers'

type State = {
  status: "error" | "success" | "pending_approval" | "rejected";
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
  const origin = headers().get('origin')

  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, password } = parsed.data;

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return {
      status: "error",
      message: "Invalid credentials. Please try again.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("status, role")
    .eq("id", authData.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      status: "error",
      message: "Account not registered. Please contact support.",
    };
  }

  switch (profile.status) {
    case "pending":
      await supabase.auth.signOut();
      return {
        status: "pending_approval",
        message: "Your account is pending approval. Please wait for confirmation.",
      };
    case "rejected":
      await supabase.auth.signOut();
      return {
        status: "rejected",
        message: "Your account was rejected. Please contact support.",
      };
    case "active":
      // Status is active, proceed to role check.
      break;
    default:
      await supabase.auth.signOut();
      return {
        status: "error",
        message: "Unknown account status. Please contact support.",
      };
  }

  // Redirect based on role
  if (profile.role === "super_admin") {
    redirect("/super-admin-dashboard");
  } else if (profile.role === "admin") {
    redirect("/admin-dashboard");
  } else {
    await supabase.auth.signOut();
    return {
      status: "error",
      message: "Invalid user role. Please contact support.",
    };
  }
}
