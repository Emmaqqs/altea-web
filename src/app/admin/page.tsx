'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminPage from './AdminPage'; // Assuming AdminPage is in the same directory

export default function ProtectedAdminPage() {
  const router = useRouter();

  useEffect(() => {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    if (isLoggedIn !== 'true') {
      router.push('/login');
    }
  }, [router]);

  // This component will only render if the user is logged in.
  // You can add a loading state here if you want.
  return <AdminPage />;
}
