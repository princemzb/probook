'use client';

import Link from 'next/link';
import { useState } from 'react';

import { resetPassword } from '@/lib/actions/auth.actions';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// Icône
const MailIcon = () => (
  <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    const result = await resetPassword({ email });

    if (!result.success) {
      setError(result.error);
      setIsLoading(false);
      return;
    }

    setSuccess(true);
    setIsLoading(false);
  }

  if (success) {
    return (
      <div className="w-full text-center">
        {/* Success icon */}
        <div className="mb-6 flex justify-center">
          <div className="h-20 w-20 rounded-full bg-success-50 flex items-center justify-center animate-scale-in">
            <svg
              className="h-10 w-10 text-success-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>

        <h1 className="font-display text-3xl font-semibold text-foreground mb-3">
          Email envoyé
        </h1>

        <p className="text-foreground-muted mb-8 max-w-sm mx-auto">
          Si un compte existe avec cette adresse email, vous recevrez un lien pour
          réinitialiser votre mot de passe.
        </p>

        <Link href="/auth/login">
          <Button variant="outline" size="lg" leftIcon={<ArrowLeftIcon />}>
            Retour à la connexion
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile logo - only visible on small screens */}
      <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-gold">
          <span className="text-white font-display font-bold text-lg">P</span>
        </div>
        <span className="text-2xl font-display font-semibold text-foreground">
          ProBook
        </span>
      </div>

      {/* Icon */}
      <div className="mb-6 flex justify-center lg:justify-start">
        <div className="h-16 w-16 rounded-full bg-gold-50 flex items-center justify-center">
          <MailIcon />
        </div>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-foreground mb-2">
          Mot de passe oublié ?
        </h1>
        <p className="text-foreground-muted">
          Entrez votre email pour recevoir un lien de réinitialisation
        </p>
      </div>

      {/* Error alert */}
      {error && (
        <Alert variant="error" className="mb-6 animate-fade-in">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          name="email"
          type="email"
          label="Email"
          placeholder="vous@exemple.com"
          required
          autoComplete="email"
          inputSize="lg"
        />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={isLoading}
        >
          Envoyer le lien de réinitialisation
        </Button>
      </form>

      {/* Footer link */}
      <p className="mt-6 text-center text-sm text-foreground-muted">
        <Link
          href="/auth/login"
          className="text-gold-600 hover:text-gold-700 font-medium transition-colors inline-flex items-center gap-1"
        >
          <ArrowLeftIcon />
          Retour à la connexion
        </Link>
      </p>
    </div>
  );
}
