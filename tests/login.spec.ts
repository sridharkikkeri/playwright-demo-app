import { expect, test } from '@playwright/test';
import { login } from './helpers';

test('logs in with the demo account', async ({ page }) => {
  await login(page);
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
});

test('shows an error for a wrong password', async ({ page }) => {
  await login(page, 'WrongPassword1!');
  await expect(page.getByRole('alert')).toHaveText(
    'Invalid email or password. Please check your credentials.',
  );
});

test('asks for an email and a password', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByText('Email address is required.')).toBeVisible();
  await expect(page.getByText('Password is required.')).toBeVisible();
});
