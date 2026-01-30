import { test, expect } from '@playwright/test';

// Les tests rendez-vous doivent s'exécuter en série car ils partagent un compte et des données
test.describe.configure({ mode: 'serial' });

test.describe('Gestion des Rendez-vous', () => {
  let testEmail: string;
  let testPassword: string;
  let tenantSlug: string;
  let clientName: string;
  let appointmentDate: string;

  test.beforeAll(async ({ browser }) => {
    const uniqueId = Date.now();
    testEmail = `rdv-${uniqueId}@example.com`;
    testPassword = 'TestPassword123!';
    tenantSlug = `rdv-test-${uniqueId}`;
    clientName = `Client RDV ${uniqueId}`;

    // Calculer une date future (demain)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    appointmentDate = tomorrow.toISOString().split('T')[0]; // Format YYYY-MM-DD

    // Créer un compte et un tenant une seule fois pour tous les tests
    const page = await browser.newPage();

    // Inscription
    await page.goto('/auth/register');
    await page.getByLabel('Nom complet').fill('Test RDV');
    await page.getByLabel('Email').fill(testEmail);
    await page.getByLabel('Mot de passe', { exact: true }).fill(testPassword);
    await page.getByLabel('Confirmer le mot de passe').fill(testPassword);
    await page.getByRole('button', { name: 'Créer mon compte' }).click();

    // Attendre la réponse
    await page.waitForTimeout(3000);

    // Se connecter
    await page.goto('/auth/login');
    const currentUrl = page.url();
    if (!currentUrl.includes('/onboarding')) {
      await page.getByLabel('Email').fill(testEmail);
      await page.getByLabel('Mot de passe').fill(testPassword);
      await page.getByRole('button', { name: 'Se connecter' }).click();
      await page.waitForURL('**/onboarding', { timeout: 10000 });
    }

    // Onboarding
    await expect(page.getByRole('heading', { name: 'Quel est votre métier ?' })).toBeVisible({ timeout: 5000 });
    const professionButton = page.getByRole('button', { name: 'Photographe' });
    await professionButton.click();

    const continuerButton = page.getByRole('button', { name: 'Continuer' });
    await expect(continuerButton).toBeEnabled({ timeout: 5000 });
    await continuerButton.click();

    // Remplir le formulaire
    await expect(page.getByRole('heading', { name: 'Configurez votre espace' })).toBeVisible({ timeout: 5000 });
    await page.getByPlaceholder('Ex: Studio Photo Marie').fill('Studio Test RDV');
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

  test('affiche la page de liste des rendez-vous vide', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);

    await expect(page.getByRole('heading', { name: 'Rendez-vous', exact: true })).toBeVisible();
    await expect(page.getByText('Aucun rendez-vous')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Planifier un rendez-vous' })).toBeVisible();
  });

  test('navigue vers la page de création de rendez-vous', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);

    await page.getByRole('link', { name: /Nouveau rendez-vous/i }).click();

    await expect(page).toHaveURL(`/${tenantSlug}/admin/rdv/nouveau`);
    await expect(page.getByRole('heading', { name: 'Nouveau rendez-vous' })).toBeVisible();
  });

  test('affiche le formulaire de création avec tous les champs', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv/nouveau`);

    // Section Client
    await expect(page.getByRole('heading', { name: 'Client', exact: true })).toBeVisible();
    await expect(page.getByLabel('Nom du client')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Téléphone')).toBeVisible();

    // Section Date et heure
    await expect(page.getByRole('heading', { name: 'Date et heure' })).toBeVisible();
    await expect(page.getByLabel('Date')).toBeVisible();
    await expect(page.getByLabel('Heure de début')).toBeVisible();
    await expect(page.getByLabel('Heure de fin')).toBeVisible();
    await expect(page.getByLabel('Type de service')).toBeVisible();
    await expect(page.getByLabel('Statut')).toBeVisible();

    // Section Notes
    await expect(page.getByRole('heading', { name: 'Notes' })).toBeVisible();
    await expect(page.getByLabel('Message ou notes')).toBeVisible();

    // Boutons
    await expect(page.getByRole('button', { name: 'Créer le rendez-vous' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Annuler' })).toBeVisible();
  });

  test('validation des champs obligatoires', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv/nouveau`);

    // Essayer de soumettre sans remplir les champs
    await page.getByRole('button', { name: 'Créer le rendez-vous' }).click();

    // Le champ nom du client devrait être focusé (validation HTML5)
    const nameInput = page.getByLabel('Nom du client');
    await expect(nameInput).toBeFocused();
  });

  test('crée un nouveau rendez-vous avec succès', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv/nouveau`);

    // Remplir les informations client
    await page.getByLabel('Nom du client').fill(clientName);
    await page.getByLabel('Email').fill('client-rdv@example.com');
    await page.getByLabel('Téléphone').fill('0612345678');

    // Remplir date et heure
    await page.getByLabel('Date').fill(appointmentDate);
    await page.getByLabel('Heure de début').fill('10:00');
    await page.getByLabel('Heure de fin').fill('11:00');
    await page.getByLabel('Type de service').fill('Séance photo portrait');

    // Ajouter une note
    await page.getByLabel('Message ou notes').fill('Client régulier, prévoir fond blanc');

    // Soumettre
    await page.getByRole('button', { name: 'Créer le rendez-vous' }).click();

    // Devrait rediriger vers la liste ou la page de détail
    await expect(page).toHaveURL(new RegExp(`/${tenantSlug}/admin/rdv`), { timeout: 10000 });

    // Attendre que le contenu soit chargé
    await page.waitForLoadState('networkidle');
  });

  test('affiche le rendez-vous créé dans la liste', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);
    await page.waitForLoadState('networkidle');

    await expect(page.getByText(clientName)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('client-rdv@example.com')).toBeVisible();
    await expect(page.getByText('Séance photo portrait')).toBeVisible();
    // Le badge "En attente" (pas le select)
    await expect(page.locator('span').filter({ hasText: 'En attente' })).toBeVisible();
  });

  test('filtre par statut fonctionne', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);

    // Sélectionner le statut "En attente"
    await page.locator('select').first().selectOption('pending');
    await page.getByRole('button', { name: 'Filtrer' }).click();

    // Le rendez-vous devrait être visible
    await expect(page.getByText(clientName)).toBeVisible();

    // Sélectionner le statut "Confirmé"
    await page.locator('select').first().selectOption('confirmed');
    await page.getByRole('button', { name: 'Filtrer' }).click();

    // Le rendez-vous ne devrait plus être visible (il est "pending")
    await expect(page.getByText('Aucun rendez-vous ne correspond')).toBeVisible({ timeout: 3000 });
  });

  test('change le statut d\'un rendez-vous depuis la liste', async ({ page }) => {
    // Aller sur la liste sans filtre (URL propre)
    await page.goto(`/${tenantSlug}/admin/rdv`);
    await page.waitForLoadState('networkidle');

    // Vérifier que le rendez-vous est visible
    await expect(page.getByText(clientName)).toBeVisible({ timeout: 10000 });

    // Le select de statut dans la ligne (h-8 px-2 text-xs) - différent du filtre (h-10 px-3)
    const inlineSelect = page.locator('select.h-8');
    await inlineSelect.selectOption('confirmed');

    // Attendre la mise à jour
    await page.waitForTimeout(1000);

    // Le badge devrait changer
    await expect(page.locator('span').filter({ hasText: 'Confirmé' })).toBeVisible({ timeout: 5000 });
  });

  test('ouvre la page de détail du rendez-vous', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);
    await page.waitForLoadState('networkidle');

    // Vérifier que le RDV est là
    await expect(page.getByText(clientName)).toBeVisible({ timeout: 10000 });

    // Cliquer sur le premier bouton "voir" (icône œil) - exclure "nouveau" et "clients"
    const detailLink = page.locator(`a[href*="/admin/rdv/"]:not([href*="nouveau"])`).first();
    await detailLink.click();

    // Vérifier les détails
    await expect(page.getByRole('heading', { name: 'Rendez-vous', exact: true })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(clientName)).toBeVisible();
    await expect(page.getByText('client-rdv@example.com')).toBeVisible();
  });

  test('navigue vers la page d\'édition du rendez-vous', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);
    await page.waitForLoadState('networkidle');

    // Aller sur la page de détail - exclure les liens "nouveau" et "clients"
    const detailLink = page.locator(`a[href*="/admin/rdv/"]:not([href*="nouveau"])`).first();
    await detailLink.click();

    // Attendre que la page de détail se charge
    await expect(page.getByRole('heading', { name: 'Rendez-vous', exact: true })).toBeVisible({ timeout: 10000 });

    // Cliquer sur Modifier (Button dans un Link)
    await page.getByRole('button', { name: 'Modifier' }).click();

    await expect(page.getByRole('heading', { name: 'Modifier le rendez-vous' })).toBeVisible({ timeout: 10000 });
    await expect(page.getByLabel('Nom du client')).toHaveValue(clientName);
  });

  test('met à jour un rendez-vous avec succès', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);
    await page.waitForLoadState('networkidle');

    // Aller sur la page de détail puis édition
    const detailLink = page.locator(`a[href*="/admin/rdv/"]:not([href*="nouveau"])`).first();
    await detailLink.click();
    await expect(page.getByRole('heading', { name: 'Rendez-vous', exact: true })).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: 'Modifier' }).click();
    await page.waitForLoadState('networkidle');

    // Modifier le type de service
    await page.getByLabel('Type de service').fill('Séance photo famille');
    await page.getByRole('button', { name: 'Enregistrer les modifications' }).click();

    // Vérifier la mise à jour (redirigé vers détail ou liste)
    await expect(page.getByText('Séance photo famille')).toBeVisible({ timeout: 10000 });
  });

  test('recherche de rendez-vous fonctionne', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);
    await page.waitForLoadState('networkidle');

    // Chercher par nom client
    await page.getByPlaceholder(/Rechercher/i).fill(clientName.split(' ')[0]);
    await page.getByRole('button', { name: 'Filtrer' }).click();
    await page.waitForLoadState('networkidle');

    // Le rendez-vous devrait apparaître
    await expect(page.getByText(clientName)).toBeVisible({ timeout: 10000 });
  });

  test('affiche un message si aucun résultat de recherche', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);
    await page.waitForLoadState('networkidle');

    // Chercher quelque chose qui n'existe pas
    await page.getByPlaceholder(/Rechercher/i).fill('xyznonexistent123');
    await page.getByRole('button', { name: 'Filtrer' }).click();
    await page.waitForLoadState('networkidle');

    // Message d'absence de résultats
    await expect(page.getByText('Aucun rendez-vous ne correspond')).toBeVisible({ timeout: 5000 });
  });

  test('supprime un rendez-vous avec confirmation', async ({ page }) => {
    await page.goto(`/${tenantSlug}/admin/rdv`);
    await page.waitForLoadState('networkidle');

    // Aller sur la page de détail - exclure les liens "nouveau"
    const detailLink = page.locator(`a[href*="/admin/rdv/"]:not([href*="nouveau"])`).first();
    await detailLink.click();

    // Attendre que la page de détail soit chargée
    await expect(page.getByRole('heading', { name: 'Rendez-vous', exact: true })).toBeVisible({ timeout: 10000 });

    // Cliquer sur supprimer
    await page.getByRole('button', { name: 'Supprimer' }).click();

    // Modal de confirmation
    await expect(page.getByText('Supprimer ce rendez-vous ?')).toBeVisible();
    await expect(page.getByText('Cette action est irréversible')).toBeVisible();

    // Confirmer la suppression
    await page.getByRole('button', { name: 'Supprimer définitivement' }).click();

    // Devrait rediriger vers la liste
    await expect(page).toHaveURL(`/${tenantSlug}/admin/rdv`, { timeout: 10000 });

    // Le rendez-vous ne devrait plus apparaître
    await expect(page.getByText('Aucun rendez-vous')).toBeVisible({ timeout: 5000 });
  });
});
