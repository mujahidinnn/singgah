import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = [
  '/id/', '/id/hotels/search', '/id/hotels/seminyak-sunset-villas', '/id/flights/search', '/id/car-rental', '/id/trains', '/id/transfers', '/id/tours', '/id/guides',
  '/id/tracker', '/id/wishlist', '/id/bookings', '/id/trips', '/id/bookings/SGDEMO01', '/id/bookings/SGDEMO02', '/id/bookings/SGDEMO04', '/id/bookings/SGDEMO07',
  '/id/bookings/SGDEMO08', '/id/tidak/ada', '/ar/', '/ar/bookings/SGDEMO02', '/en/',
];

for (const path of PAGES) {
  test(`axe ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });
}

const scan = async (page: import('@playwright/test').Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
};

test('axe: dialog dan panel yang terbuka', async ({ page }) => {
  await page.goto('/id/hotels/search', { waitUntil: 'networkidle' });
  const boxes = page.getByRole('checkbox', { name: /^Bandingkan/ });
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await page.getByRole('button', { name: /^Bandingkan \(2\/3\)/ }).click();
  expect(await scan(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('bali');
  expect(await scan(page)).toEqual([]);
  await page.keyboard.press('Escape');

  await page.goto('/id/bookings/SGDEMO01', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Ubah jadwal' }).click();
  await expect(page.locator('#move-panel')).toBeFocused();
  expect(await scan(page)).toEqual([]);
  await page.getByRole('button', { name: 'Tetap pada tanggal ini' }).click();
  await page.getByRole('button', { name: 'Batalkan pesanan' }).click();
  await expect(page.locator('#cancel-panel')).toBeFocused();
  await page.getByLabel('Alasan lain').check();
  expect(await scan(page)).toEqual([]);

  await page.goto('/id/bookings/SGDEMO02', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Check-in online/ }).first().click();
  await expect(page.locator('#seats-0')).toBeFocused();
  expect(await scan(page)).toEqual([]);

  await page.goto('/id/bookings/SGDEMO08', { waitUntil: 'networkidle' });
  expect(await scan(page)).toEqual([]);
  await page.goto('/id/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Check-in/ }).first().click();
  expect(await scan(page)).toEqual([]);
});
