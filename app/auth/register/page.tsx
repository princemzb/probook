'use client';

import Link from 'next/link';
import { useState } from 'react';

import { register } from '@/lib/actions/auth.actions';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

    // Validation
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
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Vérifiez votre email</CardTitle>
            <CardDescription>
              Un email de confirmation a été envoyé
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="mb-4 text-6xl">📧</div>
            <p className="mb-6 text-gray-600">
              Cliquez sur le lien dans l&apos;email pour activer votre compte et
              commencer la configuration de votre espace.
            </p>
            <Link href="/auth/login">
              <Button variant="outline">Retour à la connexion</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Créer un compte</CardTitle>
          <CardDescription>
            Rejoignez ProBook et développez votre activité
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="error" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              name="fullName"
              type="text"
              label="Nom complet"
              placeholder="Jean Dupont"
              required
              autoComplete="name"
            />

            <Input
              name="email"
              type="email"
              label="Email"
              placeholder="vous@exemple.com"
              required
              autoComplete="email"
            />

            <Input
              name="password"
              type="password"
              label="Mot de passe"
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />

            <Input
              name="confirmPassword"
              type="password"
              label="Confirmer le mot de passe"
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Créer mon compte
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            En créant un compte, vous acceptez nos{' '}
            <Link href="/terms" className="text-primary hover:underline">
              Conditions d&apos;utilisation
            </Link>{' '}
            et notre{' '}
            <Link href="/privacy" className="text-primary hover:underline">
              Politique de confidentialité
            </Link>
          </p>

          <p className="mt-4 text-center text-sm text-gray-600">
            Déjà un compte ?{' '}
            <Link href="/auth/login" className="text-primary hover:underline">
              Se connecter
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
