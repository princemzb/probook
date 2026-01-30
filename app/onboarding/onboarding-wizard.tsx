'use client';

import { useRouter } from 'next/navigation';
import { useState, useCallback } from 'react';

import {
  checkSlugAvailability,
  createTenant,
} from '@/lib/actions/onboarding.actions';
import { normalizeSlug } from '@/lib/utils/tenant';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

import type { Tables } from '@/lib/supabase/database.types';

type Profession = Tables<'professions'>;

interface OnboardingWizardProps {
  professionsByCategory: Record<string, Profession[]>;
  userEmail: string;
  userName: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  evenementiel: 'Événementiel',
  transport: 'Transport',
  btp: 'BTP & Artisanat',
  immobilier: 'Immobilier',
  service: 'Services',
  general: 'Général',
};

const CATEGORY_ORDER = [
  'evenementiel',
  'service',
  'btp',
  'transport',
  'immobilier',
  'general',
];

// Icônes
const CheckIcon = () => (
  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);

const LoaderIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

export function OnboardingWizard({
  professionsByCategory,
  userEmail,
  userName,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Profession
  const [selectedProfession, setSelectedProfession] =
    useState<Profession | null>(null);

  // Step 2: Tenant info
  const [businessName, setBusinessName] = useState(userName || '');
  const [slug, setSlug] = useState('');
  const [slugStatus, setSlugStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken'
  >('idle');
  const [email, setEmail] = useState(userEmail);
  const [phone, setPhone] = useState('');

  // Vérification du slug avec debounce
  const checkSlug = useCallback(async (value: string) => {
    const normalized = normalizeSlug(value);
    if (normalized.length < 3) {
      setSlugStatus('idle');
      return;
    }

    setSlugStatus('checking');
    const result = await checkSlugAvailability(normalized);

    if (result.success) {
      setSlugStatus('available');
    } else {
      setSlugStatus('taken');
      setError(result.error);
    }
  }, []);

  const handleSlugChange = (value: string) => {
    setSlug(value);
    setError(null);

    // Debounce la vérification
    const timeoutId = setTimeout(() => {
      checkSlug(value);
    }, 500);

    return () => clearTimeout(timeoutId);
  };

  const handleBusinessNameChange = (value: string) => {
    setBusinessName(value);
    // Auto-générer le slug si pas encore modifié manuellement
    if (!slug || slug === normalizeSlug(businessName)) {
      setSlug(normalizeSlug(value));
      handleSlugChange(normalizeSlug(value));
    }
  };

  const handleSubmit = async () => {
    if (!selectedProfession || slugStatus !== 'available') return;

    setIsLoading(true);
    setError(null);

    const result = await createTenant({
      name: businessName,
      slug: normalizeSlug(slug),
      professionId: selectedProfession.id,
      email,
      phone: phone || undefined,
    });

    if (!result.success) {
      setError(result.error);
      setIsLoading(false);
      return;
    }

    // Rediriger vers le dashboard du nouveau tenant
    router.push(`/${result.data.slug}/admin`);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 animate-fade-in">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-3 mb-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-gold">
            <span className="text-white font-display font-bold text-xl">P</span>
          </div>
          <span className="text-2xl font-display font-semibold text-foreground">
            ProBook
          </span>
        </div>
        <h1 className="font-display text-3xl font-semibold text-foreground">
          Bienvenue sur ProBook
        </h1>
        <p className="mt-2 text-foreground-muted">
          Configurez votre espace en quelques étapes
        </p>
      </div>

      {/* Progress */}
      <div className="mb-8 flex justify-center">
        <div className="flex items-center space-x-4">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full font-medium transition-all duration-300 ${
              step >= 1
                ? 'bg-gradient-to-br from-gold-400 to-gold-600 text-white shadow-gold'
                : 'bg-muted text-foreground-muted'
            }`}
          >
            {step > 1 ? <CheckIcon /> : '1'}
          </div>
          <div
            className={`h-1 w-16 rounded-full transition-all duration-500 ${
              step >= 2 ? 'bg-gradient-to-r from-gold-400 to-gold-600' : 'bg-muted'
            }`}
          />
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full font-medium transition-all duration-300 ${
              step >= 2
                ? 'bg-gradient-to-br from-gold-400 to-gold-600 text-white shadow-gold'
                : 'bg-muted text-foreground-muted'
            }`}
          >
            2
          </div>
        </div>
      </div>

      {error && (
        <Alert variant="error" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Step 1: Choisir le métier */}
      {step === 1 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="font-display text-xl">Quel est votre métier ?</CardTitle>
            <CardDescription>
              Sélectionnez votre activité principale pour personnaliser votre
              expérience
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {CATEGORY_ORDER.map((category) => {
                const professions = professionsByCategory[category];
                if (!professions || professions.length === 0) return null;

                return (
                  <div key={category}>
                    <h3 className="mb-3 text-sm font-medium text-foreground-muted">
                      {CATEGORY_LABELS[category] || category}
                    </h3>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {professions.map((profession) => (
                        <button
                          key={profession.id}
                          type="button"
                          onClick={() => setSelectedProfession(profession)}
                          className={`rounded-[var(--radius-md)] border p-3 text-left transition-all duration-[var(--duration-fast)] hover:border-gold-400 ${
                            selectedProfession?.id === profession.id
                              ? 'border-gold-500 bg-gold-50 ring-2 ring-gold-500/20'
                              : 'border-border hover:bg-muted/50'
                          }`}
                        >
                          <span className={`text-sm font-medium ${
                            selectedProfession?.id === profession.id
                              ? 'text-gold-700'
                              : 'text-foreground'
                          }`}>
                            {profession.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex justify-end">
              <Button
                onClick={() => setStep(2)}
                disabled={!selectedProfession}
                size="lg"
              >
                Continuer
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Informations du compte */}
      {step === 2 && (
        <Card className="animate-fade-in-up">
          <CardHeader>
            <CardTitle className="font-display text-xl">Configurez votre espace</CardTitle>
            <CardDescription>
              Ces informations seront visibles sur votre site
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                label="Nom de votre activité"
                value={businessName}
                onChange={(e) => handleBusinessNameChange(e.target.value)}
                placeholder="Ex: Studio Photo Marie"
                required
              />

              <div>
                <Input
                  label="Adresse de votre site"
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="mon-activite"
                  required
                />
                <div className="mt-2 flex items-center text-sm">
                  <span className="text-foreground-muted font-mono">
                    {normalizeSlug(slug) || 'mon-activite'}.probook.fr
                  </span>
                  {slugStatus === 'checking' && (
                    <span className="ml-2 text-foreground-muted flex items-center gap-1">
                      <LoaderIcon className="h-3 w-3 animate-spin" />
                      Vérification...
                    </span>
                  )}
                  {slugStatus === 'available' && (
                    <span className="ml-2 text-success-600 flex items-center gap-1">
                      <CheckIcon />
                      Disponible !
                    </span>
                  )}
                  {slugStatus === 'taken' && (
                    <span className="ml-2 text-error-600">Non disponible</span>
                  )}
                </div>
              </div>

              <Input
                label="Email professionnel"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@monactivite.com"
                required
              />

              <Input
                label="Téléphone (optionnel)"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="06 12 34 56 78"
              />
            </div>

            <div className="mt-8 flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
              <Button variant="outline" onClick={() => setStep(1)}>
                Retour
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={
                  !businessName ||
                  slugStatus !== 'available' ||
                  !email ||
                  isLoading
                }
                size="lg"
                leftIcon={isLoading ? <LoaderIcon className="h-4 w-4 animate-spin" /> : undefined}
              >
                {isLoading ? 'Création en cours...' : 'Créer mon espace'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info sur le métier sélectionné */}
      {selectedProfession && step === 2 && (
        <div className="mt-6 rounded-[var(--radius-md)] bg-gold-50 border border-gold-200 p-4 animate-fade-in">
          <p className="text-sm text-foreground">
            <span className="font-medium">Métier sélectionné :</span>{' '}
            <span className="text-gold-700">{selectedProfession.name}</span>
          </p>
          {selectedProfession.description && (
            <p className="mt-1 text-sm text-foreground-muted">
              {selectedProfession.description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
