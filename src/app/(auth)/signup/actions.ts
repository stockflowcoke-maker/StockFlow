"use server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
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
  const supabase = createClient();

  const { count, error: userCountError } = await adminClient.from("profiles").select("id", { count: 'exact', head: true });

  if (userCountError) {
    console.error("Error counting users:", userCountError);
    return { status: 'error', message: 'A server error occurred. Please try again later.' };
  }

  const isFirstUser = (count || 0) === 0;

  const role = isFirstUser ? 'super_admin' : 'admin';
  const status = isFirstUser ? 'active' : 'pending';

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        business_name: businessName,
        phone_number: phoneNumber,
        role: role,
        status: status,
        created_by_role: isFirstUser ? 'system' : 'user' // Example metadata
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    }
  });

  if (signUpError) {
    console.error("Signup Error:", signUpError.message);
    if (signUpError.message.includes("User already registered")) {
        return { status: 'error', message: 'A user with this email address already exists.' };
    }
    return { status: 'error', message: `Failed to create account: ${signUpError.message}` };
  }

  if (!signUpData.user) {
    return { status: 'error', message: 'Account created, but could not retrieve user details. Please try logging in.' };
  }
  
  const successMessage = isFirstUser 
    ? 'Super admin account created! Please check your email to confirm your sign-up.'
    : 'Account created! Your application is pending approval. You will receive an email once it has been reviewed.';
  
  return {
    status: 'success',
    message: successMessage,
  }
}
