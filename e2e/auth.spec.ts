import { test, expect } from '@playwright/test';

test.describe('Authentification', () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  test('affiche la page de connexion', async ({ page }) => {
    await page.goto('/auth/login');

    await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Mot de passe')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
  });

  test('affiche la page d\'inscription', async ({ page }) => {
    await page.goto('/auth/register');

    await expect(page.getByRole('heading', { name: 'Créer un compte' })).toBeVisible();
    await expect(page.getByLabel('Nom complet')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Mot de passe', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Confirmer le mot de passe')).toBeVisible();
  });

  test('affiche une erreur avec des identifiants invalides', async ({ page }) => {
    await page.goto('/auth/login');

    await page.getByLabel('Email').fill('invalid@example.com');
    await page.getByLabel('Mot de passe').fill('wrongpassword');
    await page.getByRole('button', { name: 'Se connecter' }).click();

    // Attendre le message d'erreur
    await expect(page.getByText('Email ou mot de passe incorrect')).toBeVisible({ timeout: 5000 });
  });

  test('inscription et redirection vers onboarding', async ({ page }) => {
    await page.goto('/auth/register');

    await page.getByLabel('Nom complet').fill('Test User');
    await page.getByLabel('Email').fill(testEmail);
    await page.getByLabel('Mot de passe', { exact: true }).fill(testPassword);
    await page.getByLabel('Confirmer le mot de passe').fill(testPassword);
    await page.getByRole('button', { name: 'Créer mon compte' }).click();

    // Attendre la redirection ou le message de succès
    // Note: avec enable_confirmations=false, on affiche un message de vérification email
    await expect(page.getByText(/Vérifiez votre email|onboarding/)).toBeVisible({ timeout: 10000 });
  });

  test('lien vers inscription depuis login', async ({ page }) => {
    await page.goto('/auth/login');

    await page.getByRole('link', { name: 'Créer un compte' }).click();

    await expect(page).toHaveURL('/auth/register');
  });

  test('lien vers connexion depuis inscription', async ({ page }) => {
    await page.goto('/auth/register');

    await page.getByRole('link', { name: 'Se connecter' }).click();

    await expect(page).toHaveURL('/auth/login');
  });

  test('lien mot de passe oublié', async ({ page }) => {
    await page.goto('/auth/login');

    await page.getByRole('link', { name: 'Mot de passe oublié' }).click();

    await expect(page).toHaveURL('/auth/forgot-password');
  });
});
