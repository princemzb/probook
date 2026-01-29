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
    <div className="mx-auto max-w-3xl px-4 py-12">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900">
          Bienvenue sur ProBook
        </h1>
        <p className="mt-2 text-gray-600">
          Configurez votre espace en quelques étapes
        </p>
      </div>

      {/* Progress */}
      <div className="mb-8 flex justify-center">
        <div className="flex items-center space-x-4">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full ${
              step >= 1 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
            }`}
          >
            1
          </div>
          <div
            className={`h-1 w-16 ${step >= 2 ? 'bg-primary' : 'bg-gray-200'}`}
          />
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full ${
              step >= 2 ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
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
        <Card>
          <CardHeader>
            <CardTitle>Quel est votre métier ?</CardTitle>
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
                    <h3 className="mb-3 text-sm font-medium text-gray-500">
                      {CATEGORY_LABELS[category] || category}
                    </h3>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {professions.map((profession) => (
                        <button
                          key={profession.id}
                          type="button"
                          onClick={() => setSelectedProfession(profession)}
                          className={`rounded-lg border p-3 text-left transition-all hover:border-primary ${
                            selectedProfession?.id === profession.id
                              ? 'border-primary bg-primary/5 ring-2 ring-primary'
                              : 'border-gray-200'
                          }`}
                        >
                          <span className="text-sm font-medium">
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
              >
                Continuer
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Informations du compte */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Configurez votre espace</CardTitle>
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
                <div className="mt-1 flex items-center text-sm">
                  <span className="text-gray-500">
                    {normalizeSlug(slug) || 'mon-activite'}.probook.fr
                  </span>
                  {slugStatus === 'checking' && (
                    <span className="ml-2 text-gray-400">Vérification...</span>
                  )}
                  {slugStatus === 'available' && (
                    <span className="ml-2 text-green-600">Disponible !</span>
                  )}
                  {slugStatus === 'taken' && (
                    <span className="ml-2 text-red-600">Non disponible</span>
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

            <div className="mt-8 flex justify-between">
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
                isLoading={isLoading}
              >
                Créer mon espace
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info sur le métier sélectionné */}
      {selectedProfession && step === 2 && (
        <div className="mt-6 rounded-lg bg-primary/5 p-4">
          <p className="text-sm text-gray-600">
            <span className="font-medium">Métier sélectionné :</span>{' '}
            {selectedProfession.name}
          </p>
          {selectedProfession.description && (
            <p className="mt-1 text-sm text-gray-500">
              {selectedProfession.description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
