import { Suspense } from 'react';

import { LoginForm } from './login-form';

function LoginFormSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-8 w-32 bg-muted rounded-lg" />
        <div className="h-5 w-48 bg-muted rounded" />
      </div>
      <div className="space-y-4">
        <div className="h-11 bg-muted rounded-[var(--radius-md)]" />
        <div className="h-11 bg-muted rounded-[var(--radius-md)]" />
        <div className="h-11 bg-muted rounded-[var(--radius-md)]" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFormSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}
