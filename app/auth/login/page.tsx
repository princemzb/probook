import { Suspense } from 'react';

import { LoginForm } from './login-form';

function LoginFormFallback() {
  return (
    <div className="w-full max-w-md animate-pulse">
      <div className="h-96 rounded-lg bg-gray-200" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <Suspense fallback={<LoginFormFallback />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
