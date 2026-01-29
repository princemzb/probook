import { test, expect } from '@playwright/test';

test.describe('ProBook Landing Page', () => {
  test('should display the homepage', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/ProBook/);
  });

  test('should navigate to pricing page', async ({ page }) => {
    await page.goto('/');
    // Add navigation test when pricing page exists
  });
});
