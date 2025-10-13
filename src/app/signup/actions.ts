
"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase/admin";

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

  const parsed = schema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    const errorMessage = parsed.error.errors.map(e => e.message).join(', ');
    return { status: "error", message: errorMessage };
  }

  const { email, password, fullName, businessName, phoneNumber } = parsed.data;

  // Use the ADMIN client to create the user. This allows us to set them as 'active' immediately.
  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // This marks the email as confirmed, allowing immediate login.
    app_metadata: {
        // This data is used by the database trigger to create the profile.
        full_name: fullName,
        business_name: businessName,
        phone_number: phoneNumber,
        role: 'admin',
        status: 'active'
    }
  });

  if (error) {
    console.error("Signup Error:", error.message);
    return { status: 'error', message: `Failed to create account: ${error.message}` };
  }

  if (!data.user) {
    return { status: 'error', message: 'Could not create user account.' };
  }

  // On successful signup, sign the user in and redirect to the dashboard.
  const supabase = createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
      return { status: 'error', message: `Account created, but login failed: ${signInError.message}`};
  }

  redirect("/admin-dashboard");
}
