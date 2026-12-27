import { expect, test, type Page } from '@playwright/test';
import { login } from './helpers';

/** Reads an amount such as "-$12.90" as 12.9. */
async function amount(page: Page, testId: string) {
  const text = await page.getByTestId(testId).innerText();
  return Number(text.replace(/[^0-9.]/g, ''));
}

test.beforeEach(async ({ page }) => {
  await login(page);
  await page.getByRole('link', { name: /Products/ }).first().click();
  await page.getByRole('button', { name: /^Add .* to cart$/ }).first().click();
  await page.getByRole('link', { name: /Cart/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Your Shopping Cart' })).toBeVisible();
});

test('shows the subtotal of the added product', async ({ page }) => {
  expect(await amount(page, 'summary-subtotal')).toBeGreaterThan(0);
});

test('SAVE10 takes 10 percent off the order', async ({ page }) => {
  const subtotal = await amount(page, 'summary-subtotal');
  await page.getByLabel('Promo Code').fill('SAVE10');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByTestId('summary-discount')).toHaveText(`-$${(subtotal * 0.1).toFixed(2)}`);
});

test('rejects an unknown promo code', async ({ page }) => {
  await page.getByLabel('Promo Code').fill('NOPE');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('Invalid promo code.')).toBeVisible();
});
