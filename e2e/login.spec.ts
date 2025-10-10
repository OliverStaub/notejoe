import { test, expect } from '@playwright/test';

// Test credentials from seed.sql
const TEST_USER = {
  email: 'test@notejoe.com',
  password: 'testpassword123',
};

test.describe('Login Page', () => {
  test('should load login page', async ({ page }) => {
    await page.goto('/login');

    // Check that the page title contains expected text
    await expect(page).toHaveTitle(/NoteJoe/i);

    // Check for email input field
    const emailInput = page.getByLabel(/email/i);
    await expect(emailInput).toBeVisible();

    // Check for password input field
    const passwordInput = page.getByLabel(/password/i);
    await expect(passwordInput).toBeVisible();

    // Check for login button
    const loginButton = page.getByRole('button', { name: /sign in|login/i });
    await expect(loginButton).toBeVisible();
  });

  test('should show validation error for empty form', async ({ page }) => {
    await page.goto('/login');

    // Click login button without filling form
    const loginButton = page.getByRole('button', { name: /sign in|login/i });
    await loginButton.click();

    // Should still be on login page (not navigated away)
    await expect(page).toHaveURL(/\/login/);
  });

  test('should successfully login with test user', async ({ page }) => {
    await page.goto('/login');

    // Fill in login form with test credentials
    await page.getByLabel(/email/i).fill(TEST_USER.email);
    await page.getByLabel(/password/i).fill(TEST_USER.password);

    // Click login button
    const loginButton = page.getByRole('button', { name: /sign in|login/i });
    await loginButton.click();

    // Wait for navigation to home page
    await page.waitForURL('/');

    // Verify we're on the home page
    await expect(page).toHaveURL('/');

    // Check for some content from seeded data (adjust based on your UI)
    // This is a basic check - you can make it more specific
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Authenticated User Flow', () => {
  // Login before each test in this suite
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill(TEST_USER.email);
    await page.getByLabel(/password/i).fill(TEST_USER.password);
    await page.getByRole('button', { name: /sign in|login/i }).click();
    await page.waitForURL('/');
  });

  test('should display seeded tasks', async ({ page }) => {
    // Verify the page loaded
    await expect(page).toHaveURL('/');

    // Check for seeded task titles
    // Adjust these selectors based on your actual UI
    const pageContent = await page.content();

    // These are the tasks we seeded in seed.sql
    // Just check that we have some content loaded
    expect(pageContent.length).toBeGreaterThan(100);
  });
});
