'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

import type { ActionResult } from '@/lib/types';

// ============================================
// Types
// ============================================

interface LoginData {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
}

interface ResetPasswordData {
  email: string;
}

interface UpdatePasswordData {
  password: string;
}

// ============================================
// Actions
// ============================================

/**
 * Connexion avec email/mot de passe
 */
export async function login(data: LoginData): Promise<ActionResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password,
  });

  if (error) {
    return {
      success: false,
      error: getAuthErrorMessage(error.message),
    };
  }

  revalidatePath('/', 'layout');
  return { success: true, data: undefined };
}

/**
 * Inscription avec email/mot de passe
 */
export async function register(data: RegisterData): Promise<ActionResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        full_name: data.fullName,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return {
      success: false,
      error: getAuthErrorMessage(error.message),
    };
  }

  return { success: true, data: undefined };
}

/**
 * Déconnexion
 */
export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/');
}

/**
 * Demande de réinitialisation de mot de passe
 */
export async function resetPassword(
  data: ResetPasswordData
): Promise<ActionResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/auth/update-password`,
  });

  if (error) {
    return {
      success: false,
      error: getAuthErrorMessage(error.message),
    };
  }

  return { success: true, data: undefined };
}

/**
 * Mise à jour du mot de passe
 */
export async function updatePassword(
  data: UpdatePasswordData
): Promise<ActionResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({
    password: data.password,
  });

  if (error) {
    return {
      success: false,
      error: getAuthErrorMessage(error.message),
    };
  }

  revalidatePath('/', 'layout');
  return { success: true, data: undefined };
}

/**
 * Connexion avec OAuth (Google, etc.)
 */
export async function loginWithOAuth(
  provider: 'google' | 'github'
): Promise<ActionResult<string>> {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) {
    return {
      success: false,
      error: getAuthErrorMessage(error.message),
    };
  }

  return { success: true, data: data.url };
}

/**
 * Récupérer l'utilisateur courant
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

// ============================================
// Helpers
// ============================================

function getAuthErrorMessage(errorMessage: string): string {
  const errorMap: Record<string, string> = {
    'Invalid login credentials': 'Email ou mot de passe incorrect',
    'Email not confirmed': 'Veuillez confirmer votre email avant de vous connecter',
    'User already registered': 'Un compte existe déjà avec cet email',
    'Password should be at least 6 characters':
      'Le mot de passe doit contenir au moins 6 caractères',
    'Unable to validate email address: invalid format':
      'Format d\'email invalide',
    'Email rate limit exceeded':
      'Trop de tentatives. Veuillez réessayer plus tard.',
  };

  return errorMap[errorMessage] || errorMessage;
}
