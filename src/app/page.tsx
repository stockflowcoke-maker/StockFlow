
import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect to the login page as the default action.
  redirect('/login');
}
