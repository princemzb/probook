'use client';

import Link from 'next/link';
import { useState } from 'react';

import { register } from '@/lib/actions/auth.actions';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    const fullName = formData.get('fullName') as string;

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      setIsLoading(false);
      return;
    }

    const result = await register({ email, password, fullName });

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
          Vérifiez votre email
        </h1>

        <p className="text-foreground-muted mb-8 max-w-sm mx-auto">
          Un email de confirmation a été envoyé. Cliquez sur le lien pour activer
          votre compte et commencer la configuration de votre espace.
        </p>

        <Link href="/auth/login">
          <Button variant="outline" size="lg">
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

      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold text-foreground mb-2">
          Créer un compte
        </h1>
        <p className="text-foreground-muted">
          Rejoignez ProBook et développez votre activité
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
          name="fullName"
          type="text"
          label="Nom complet"
          placeholder="Jean Dupont"
          required
          autoComplete="name"
          inputSize="lg"
        />

        <Input
          name="email"
          type="email"
          label="Email"
          placeholder="vous@exemple.com"
          required
          autoComplete="email"
          inputSize="lg"
        />

        <Input
          name="password"
          type="password"
          label="Mot de passe"
          placeholder="••••••••"
          required
          autoComplete="new-password"
          hint="Minimum 6 caractères"
          inputSize="lg"
        />

        <Input
          name="confirmPassword"
          type="password"
          label="Confirmer le mot de passe"
          placeholder="••••••••"
          required
          autoComplete="new-password"
          inputSize="lg"
        />

        <Button
          type="submit"
          className="w-full"
          size="lg"
          isLoading={isLoading}
        >
          Créer mon compte
        </Button>
      </form>

      {/* Terms */}
      <p className="mt-6 text-center text-sm text-foreground-muted">
        En créant un compte, vous acceptez nos{' '}
        <Link
          href="/terms"
          className="text-primary hover:text-primary-hover transition-colors"
        >
          Conditions d&apos;utilisation
        </Link>{' '}
        et notre{' '}
        <Link
          href="/privacy"
          className="text-primary hover:text-primary-hover transition-colors"
        >
          Politique de confidentialité
        </Link>
      </p>

      {/* Footer link */}
      <p className="mt-6 text-center text-sm text-foreground-muted">
        Déjà un compte ?{' '}
        <Link
          href="/auth/login"
          className="text-primary hover:text-primary-hover font-medium transition-colors"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
