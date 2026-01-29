import { test, expect } from '@playwright/test';

test.describe('Onboarding', () => {
  test('parcours complet: inscription → login → onboarding → dashboard', async ({ page }) => {
    const uniqueId = Date.now();
    const testEmail = `e2e-${uniqueId}@example.com`;
    const testPassword = 'TestPassword123!';
    const tenantSlug = `tenant-${uniqueId}`;

    // 1. Inscription
    await page.goto('/auth/register');
    await expect(page.getByRole('heading', { name: 'Créer un compte' })).toBeVisible();

    await page.getByLabel('Nom complet').fill('Test E2E');
    await page.getByLabel('Email').fill(testEmail);
    await page.getByLabel('Mot de passe', { exact: true }).fill(testPassword);
    await page.getByLabel('Confirmer le mot de passe').fill(testPassword);
    await page.getByRole('button', { name: 'Créer mon compte' }).click();

    // Attendre la réponse (soit message de confirmation, soit redirection)
    await page.waitForTimeout(3000);

    // 2. Login (navigation explicite)
    await page.goto('/auth/login');

    // Si redirigé vers onboarding, c'est que l'utilisateur est déjà connecté
    const currentUrl = page.url();
    if (currentUrl.includes('/onboarding')) {
      // Déjà connecté et redirigé, on continue
    } else {
      // Page de login visible, on se connecte
      await page.getByLabel('Email').fill(testEmail);
      await page.getByLabel('Mot de passe').fill(testPassword);
      await page.getByRole('button', { name: 'Se connecter' }).click();
      await page.waitForURL('**/onboarding', { timeout: 10000 });
    }

    // 3. Onboarding - Étape 1: Sélection profession
    await expect(page.getByRole('heading', { name: 'Quel est votre métier ?' })).toBeVisible({ timeout: 5000 });

    // Cliquer sur une profession et attendre que le bouton Continuer soit activé
    const professionButton = page.getByRole('button', { name: 'Photographe' });
    await professionButton.click();

    // Attendre que le bouton Continuer soit activé (profession sélectionnée)
    const continuerButton = page.getByRole('button', { name: 'Continuer' });
    await expect(continuerButton).toBeEnabled({ timeout: 5000 });
    await continuerButton.click();

    // 4. Onboarding - Étape 2: Configuration tenant
    await expect(page.getByRole('heading', { name: 'Configurez votre espace' })).toBeVisible({ timeout: 5000 });
    await page.getByPlaceholder('Ex: Studio Photo Marie').fill('Mon Salon E2E');
    await page.getByPlaceholder('mon-activite').fill(tenantSlug);
    await page.getByPlaceholder('06 12 34 56 78').fill('0612345678');
    await page.getByRole('button', { name: 'Créer mon espace' }).click();

    // 5. Vérifier redirection vers dashboard
    await expect(page).toHaveURL(new RegExp(`/${tenantSlug}/admin`), { timeout: 15000 });
    await expect(page.getByRole('heading', { name: /bienvenue sur Mon Salon E2E/i })).toBeVisible();
    await expect(page.getByText('Tableau de bord')).toBeVisible();
  });

  test('navigation retour fonctionne dans l\'onboarding', async ({ page }) => {
    const uniqueId = Date.now();
    const testEmail = `e2e-nav-${uniqueId}@example.com`;
    const testPassword = 'TestPassword123!';

    // Setup: créer compte et aller à l'onboarding
    await page.goto('/auth/register');
    await page.getByLabel('Nom complet').fill('Test Nav');
    await page.getByLabel('Email').fill(testEmail);
    await page.getByLabel('Mot de passe', { exact: true }).fill(testPassword);
    await page.getByLabel('Confirmer le mot de passe').fill(testPassword);
    await page.getByRole('button', { name: 'Créer mon compte' }).click();
    await page.waitForTimeout(3000);

    await page.goto('/auth/login');
    const url = page.url();
    if (!url.includes('/onboarding')) {
      await page.getByLabel('Email').fill(testEmail);
      await page.getByLabel('Mot de passe').fill(testPassword);
      await page.getByRole('button', { name: 'Se connecter' }).click();
      await page.waitForURL('**/onboarding', { timeout: 10000 });
    }

    // Aller à l'étape 2
    const professionButton = page.getByRole('button', { name: /Photographe/i }).first();
    await professionButton.click();

    // Attendre que le bouton Continuer soit activé
    const continuerButton = page.getByRole('button', { name: 'Continuer' });
    await expect(continuerButton).toBeEnabled({ timeout: 5000 });
    await continuerButton.click();
    await expect(page.getByRole('heading', { name: 'Configurez votre espace' })).toBeVisible({ timeout: 5000 });

    // Revenir à l'étape 1
    await page.getByRole('button', { name: 'Retour' }).click();
    await expect(page.getByRole('heading', { name: 'Quel est votre métier ?' })).toBeVisible({ timeout: 5000 });
  });
});
