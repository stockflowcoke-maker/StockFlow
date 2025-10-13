
"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

type State = {
  status: "error" | "success";
  message: string;
} | null;

const schema = z.object({
  fullName: z.string().min(1, { message: "Full name is required." }),
  businessName: z.string().min(1, { message: "Business name is required." }),
  phoneNumber: z.string().min(1, { message: "Phone number is required." }),
  email: z.string().email({ message: "Invalid email address." }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters." }),
});

export async function signupAction(
  prevState: State,
  formData: FormData
): Promise<State> {
  const supabase = createClient();

  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const errorMessage = parsed.error.errors.map(e => e.message).join(', ');
    return { status: "error", message: errorMessage };
  }

  const { email, password, fullName, businessName, phoneNumber } = parsed.data;

  // The database trigger 'handle_new_user' will create the profile.
  // We pass the additional data via the options.
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
        data: {
            full_name: fullName,
            business_name: businessName,
            phone_number: phoneNumber,
            role: 'admin', // Explicitly set role on signup
            status: 'active' // Set status to active immediately
        }
    }
  });

  if (error) {
    console.error("Signup Error:", error.message);
    return { status: 'error', message: error.message };
  }

  if (!data.user) {
    return { status: 'error', message: 'Could not create user account.' };
  }

  // On successful signup, redirect to the dashboard.
  redirect("/admin-dashboard");
}
