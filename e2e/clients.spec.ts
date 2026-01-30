import { test, expect } from '@playwright/test';

// Les tests clients doivent s'exécuter en série car ils partagent un compte et des données
test.describe.configure({ mode: 'serial' });

test.describe('Gestion des Clients', () => {
  let testEmail: string;
  let testPassword: string;
  let tenantSlug: string;
  let clientName: string;

  test.beforeAll(async ({ browser }) => {
    const uniqueId = Date.now();
    testEmail = `clients-${uniqueId}@example.com`;
    testPassword = 'TestPassword123!';
    tenantSlug = `clients-test-${uniqueId}`;
    clientName = `Client Test ${uniqueId}`;

    // Créer un compte et un tenant une seule fois pour tous les tests
    const page = await browser.newPage();

    // Inscription
    await page.goto('/auth/register');
    await page.getByLabel('Nom complet').fill('Test Clients');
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
    await page.getByPlaceholder('Ex: Studio Photo Marie').fill('Studio Test Clients');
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

  test('affiche la page de liste des clients vide', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients`);

    await expect(page.getByRole('heading', { name: 'Clients' })).toBeVisible();
    await expect(page.getByText('Aucun client')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ajouter un client' })).toBeVisible();
  });

  test('navigue vers la page de création de client', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients`);

    await page.getByRole('link', { name: 'Ajouter un client' }).click();

    await expect(page).toHaveURL(`/${tenantSlug}/admin/clients/nouveau`);
    await expect(page.getByRole('heading', { name: 'Nouveau client' })).toBeVisible();
  });

  test('affiche le formulaire de création avec tous les champs', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients/nouveau`);

    await expect(page.getByLabel('Nom')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Téléphone')).toBeVisible();
    await expect(page.getByLabel('Entreprise')).toBeVisible();
    await expect(page.getByLabel('Adresse')).toBeVisible();
    await expect(page.getByLabel('Code postal')).toBeVisible();
    await expect(page.getByLabel('Ville')).toBeVisible();
    await expect(page.getByLabel('Notes')).toBeVisible();
    await expect(page.getByRole('button', { name: /Créer|Enregistrer/ })).toBeVisible();
  });

  test('validation du champ nom obligatoire', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients/nouveau`);

    // Essayer de soumettre sans remplir le nom
    await page.getByRole('button', { name: /Créer|Enregistrer/ }).click();

    // Le navigateur devrait afficher une validation HTML5
    const nameInput = page.getByLabel('Nom');
    await expect(nameInput).toBeFocused();
  });

  test('crée un nouveau client avec succès', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients/nouveau`);

    // Remplir le formulaire
    await page.getByLabel('Nom').fill(clientName);
    await page.getByLabel('Email').fill('client-test@example.com');
    await page.getByLabel('Téléphone').fill('0612345678');
    await page.getByLabel('Entreprise').fill('Entreprise Test');
    await page.getByLabel('Notes').fill('Notes de test pour ce client');

    // Soumettre
    await page.getByRole('button', { name: /Créer|Enregistrer/ }).click();

    // Devrait rediriger vers la liste ou la page de détail
    await expect(page).toHaveURL(new RegExp(`/${tenantSlug}/admin/clients`), { timeout: 5000 });
    await expect(page.getByText(clientName)).toBeVisible();
  });

  test('affiche le client créé dans la liste', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients`);

    await expect(page.getByText(clientName)).toBeVisible();
    await expect(page.getByText('client-test@example.com')).toBeVisible();
  });

  test('ouvre la page de détail du client', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients`);

    // Cliquer sur le client
    await page.getByRole('link', { name: clientName }).click();

    // Vérifier les détails
    await expect(page.getByRole('heading', { name: clientName })).toBeVisible();
    await expect(page.getByText('client-test@example.com')).toBeVisible();
    await expect(page.getByText('Entreprise Test')).toBeVisible();
  });

  test('navigue vers la page d\'édition du client', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients`);
    await page.getByRole('link', { name: clientName }).click();

    await page.getByRole('link', { name: 'Modifier' }).click();

    await expect(page.getByRole('heading', { name: /Modifier/ })).toBeVisible();
    await expect(page.getByLabel('Nom')).toHaveValue(clientName);
  });

  test('met à jour un client avec succès', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients`);
    await page.getByRole('link', { name: clientName }).click();
    await page.getByRole('link', { name: 'Modifier' }).click();

    // Modifier le nom
    const updatedName = `${clientName} Updated`;
    await page.getByLabel('Nom').fill(updatedName);
    await page.getByRole('button', { name: /Enregistrer|Mettre à jour/ }).click();

    // Vérifier la mise à jour
    await expect(page.getByText(updatedName)).toBeVisible({ timeout: 5000 });

    // Remettre le nom original pour les tests suivants
    clientName = updatedName;
  });

  test('recherche de clients fonctionne', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients`);

    // Chercher par nom
    await page.getByPlaceholder(/Rechercher/i).fill('Updated');

    // Le client devrait apparaître
    await expect(page.getByText(clientName)).toBeVisible();
  });

  test('affiche un message si aucun résultat de recherche', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients`);

    // Chercher quelque chose qui n'existe pas
    await page.getByPlaceholder(/Rechercher/i).fill('xyznonexistent123');

    // Message d'absence de résultats
    await expect(page.getByText('Aucun client')).toBeVisible({ timeout: 3000 });
  });

  test('supprime un client avec confirmation', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/clients`);
    await page.getByRole('link', { name: clientName }).click();

    // Cliquer sur supprimer
    await page.getByRole('button', { name: 'Supprimer' }).click();

    // Modal de confirmation
    await expect(page.getByText('Supprimer ce client ?')).toBeVisible();
    await expect(page.getByText('Cette action est irréversible')).toBeVisible();

    // Confirmer la suppression
    await page.getByRole('button', { name: 'Supprimer' }).nth(1).click();

    // Devrait rediriger vers la liste
    await expect(page).toHaveURL(`/${tenantSlug}/admin/clients`, { timeout: 5000 });

    // Le client ne devrait plus apparaître
    await expect(page.getByText('Aucun client')).toBeVisible();
  });
});
