
import { redirect } from 'next/navigation';

// This page is deprecated for the Super Admin role.
// Redirect to the main dashboard to avoid confusion.
export default function ProductsPage() {
    redirect('/super-admin-dashboard');
}
