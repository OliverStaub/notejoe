'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthSuccess() {
  const router = useRouter();

  useEffect(() => {
    // After successful OAuth, redirect to main app
    // The AuthContext will automatically detect the logged-in user
    router.push('/');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">Authentication Successful!</h1>
        <p className="text-muted-foreground">Redirecting you to your tasks...</p>
      </div>
    </div>
  );
}
