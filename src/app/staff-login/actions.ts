
"use server";

import { z } from "zod";
import { createServerActionClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { adminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";

type State = {
  status: "error" | "success";
  message: string;
} | null;

const schema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
  businessId: z.string().min(1, { message: "Business ID is required." }),
});

export async function staffLogin(
  prevState: State,
  formData: FormData
): Promise<State> {
  const supabase = createServerActionClient({ cookies });

  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.errors.map((e) => e.message).join(", "),
    };
  }

  const { email, password, businessId } = parsed.data;

  // 1. Authenticate the user
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return {
      status: "error",
      message: "Invalid credentials. Please check your email and password.",
    };
  }

  // 2. Fetch the user's profile using the Admin client to check their role and status.
  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("role, status, manager_id")
    .eq("id", authData.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return {
      status: "error",
      message: "Could not find a profile associated with this account.",
    };
  }
  
  // 3. Security checks for the staff member
  const isStaff = profile.role === 'staff' || profile.role === 'cashier' || profile.role === 'stock_manager';
  if (!isStaff || profile.status !== 'active') {
    await supabase.auth.signOut();
    return {
        status: "error",
        message: "This account is not an active staff account.",
    };
  }

  if (!profile.manager_id) {
    await supabase.auth.signOut();
    return {
        status: "error",
        message: "This staff account is not linked to a business manager.",
    };
  }
  
  // 4. Fetch the manager's profile to get the canonical business_id
  const { data: managerProfile, error: managerError } = await adminClient
    .from('profiles')
    .select('business_id')
    .eq('id', profile.manager_id)
    .single();

  if (managerError || !managerProfile) {
    await supabase.auth.signOut();
    return {
        status: "error",
        message: "Could not verify the associated business information.",
    };
  }
  
  // 5. Final check: Does the provided Business ID match the manager's?
  if (managerProfile.business_id !== businessId) {
     await supabase.auth.signOut();
     return {
        status: "error",
        message: "The provided Business ID is incorrect for this account.",
     };
  }

  // All checks passed, redirect to the staff dashboard
  redirect("/staff-dashboard");
}
