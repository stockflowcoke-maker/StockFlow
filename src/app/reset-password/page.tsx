
import { redirect } from 'next/navigation';

// This page is deprecated. The new flow directs users to /update-password
// after clicking the magic link. This page can be removed, but a redirect
// ensures any old links don't break.
export default function ResetPasswordPage() {
    redirect('/forgot-password');
}
