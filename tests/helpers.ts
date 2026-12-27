import type { Page } from '@playwright/test';

/** Logs in with the demo account from the README. It works only in this app. */
export async function login(page: Page, password = 'Password123!') {
  await page.goto('/login');
  await page.getByLabel('Email address').fill('playwright.mcp@meridian.io');
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
}
