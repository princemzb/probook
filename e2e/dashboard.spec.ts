import { test, expect } from '@playwright/test';

// Les tests dashboard doivent s'exécuter en série car ils partagent un compte
test.describe.configure({ mode: 'serial' });

test.describe('Dashboard Admin', () => {
  let testEmail: string;
  let testPassword: string;
  let tenantSlug: string;

  test.beforeAll(async ({ browser }) => {
    const uniqueId = Date.now();
    testEmail = `dashboard-${uniqueId}@example.com`;
    testPassword = 'TestPassword123!';
    tenantSlug = `dashboard-test-${uniqueId}`;

    // Créer un compte et un tenant une seule fois pour tous les tests
    const page = await browser.newPage();

    // Inscription
    await page.goto('/auth/register');
    await page.getByLabel('Nom complet').fill('Test Dashboard');
    await page.getByLabel('Email').fill(testEmail);
    await page.getByLabel('Mot de passe', { exact: true }).fill(testPassword);
    await page.getByLabel('Confirmer le mot de passe').fill(testPassword);
    await page.getByRole('button', { name: 'Créer mon compte' }).click();

    // Attendre la réponse
    await page.waitForTimeout(3000);

    // Se connecter (gérer le cas où l'utilisateur est déjà sur onboarding)
    await page.goto('/auth/login');
    const currentUrl = page.url();
    if (!currentUrl.includes('/onboarding')) {
      await page.getByLabel('Email').fill(testEmail);
      await page.getByLabel('Mot de passe').fill(testPassword);
      await page.getByRole('button', { name: 'Se connecter' }).click();
      await page.waitForURL('**/onboarding', { timeout: 10000 });
    }

    // Onboarding - cliquer sur une profession
    await expect(page.getByRole('heading', { name: 'Quel est votre métier ?' })).toBeVisible({ timeout: 5000 });
    const professionButton = page.getByRole('button', { name: 'Photographe' });
    await professionButton.click();

    // Attendre que le bouton Continuer soit activé
    const continuerButton = page.getByRole('button', { name: 'Continuer' });
    await expect(continuerButton).toBeEnabled({ timeout: 5000 });
    await continuerButton.click();

    // Remplir le formulaire
    await expect(page.getByRole('heading', { name: 'Configurez votre espace' })).toBeVisible({ timeout: 5000 });
    await page.getByPlaceholder('Ex: Studio Photo Marie').fill('Studio Photo Test');
    await page.getByPlaceholder('mon-activite').fill(tenantSlug);
    await page.getByPlaceholder('06 12 34 56 78').fill('0612345678');
    await page.getByRole('button', { name: 'Créer mon espace' }).click();

    await page.waitForURL(`**/${tenantSlug}/admin`, { timeout: 15000 });
    await page.close();
  });

  test.beforeEach(async ({ page }) => {
    // Se connecter avant chaque test
    await page.goto('/auth/login');
    await page.getByLabel('Email').fill(testEmail);
    await page.getByLabel('Mot de passe').fill(testPassword);
    await page.getByRole('button', { name: 'Se connecter' }).click();

    // Attendre la redirection vers le dashboard
    await page.waitForURL(`**/${tenantSlug}/admin`, { timeout: 10000 });
  });

  test('affiche le dashboard avec le nom du tenant', async ({ page }) => {
    await expect(page.getByText('Studio Photo Test').first()).toBeVisible();
    await expect(page.getByText(/Bienvenue|bienvenue/i)).toBeVisible();
  });

  test('affiche les statistiques', async ({ page }) => {
    await expect(page.getByText('Rendez-vous à venir')).toBeVisible();
    await expect(page.getByRole('main').getByText('Clients', { exact: true })).toBeVisible();
    await expect(page.getByText('Modules actifs')).toBeVisible();
  });

  test('affiche la sidebar avec les liens de navigation', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'Tableau de bord' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Rendez-vous', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Clients', exact: true })).toBeVisible();
  });

  test('affiche les actions rapides', async ({ page }) => {
    await expect(page.getByText('Actions rapides')).toBeVisible();
    await expect(page.getByText('Nouveau RDV')).toBeVisible();
    await expect(page.getByText('Nouveau client')).toBeVisible();
  });

  test('bouton déconnexion fonctionne', async ({ page }) => {
    await page.getByRole('button', { name: 'Déconnexion' }).click();

    // Devrait être déconnecté - vérifie qu'on n'est plus sur le dashboard admin
    await page.waitForURL((url) => !url.pathname.includes('/admin'), { timeout: 5000 });

    // Vérifier qu'on est sur la page d'accueil ou login
    const url = page.url();
    expect(url.endsWith('/') || url.includes('/auth/login')).toBeTruthy();
  });

  test('affiche le bandeau trial si en période d\'essai', async ({ page }) => {
    // Le tenant devrait être en trial par défaut
    await expect(page.getByText('Période d\'essai')).toBeVisible();
    await expect(page.getByText('jours restants')).toBeVisible();
  });
});
