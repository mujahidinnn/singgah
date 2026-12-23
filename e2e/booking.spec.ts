import { expect, test } from '@playwright/test';

test('pesan paket wisata -> e-tiket -> batalkan dengan alasan -> rekap', async ({ page }) => {
  await page.goto('/id/tours');
  await page.getByRole('button', { name: /^Pesan/ }).first().click();
  await expect(page).toHaveURL(/\/id\/checkout/);

  await page.locator('input[formControlName=firstName]').fill('Budi');
  await page.locator('input[formControlName=lastName]').fill('Santoso');
  await page.locator('input[formControlName=email]').fill('budi@example.com');
  await page.locator('input[formControlName=phone]').fill('81234567890');
  await page.getByRole('button', { name: /pembayaran/i }).click();
  await page.getByText('QRIS').first().click();
  await page.locator('form button.btn-primary').last().click();

  await page.goto('/id/bookings');
  await page.getByRole('link', { name: /Budi Santoso/ }).first().click();
  await expect(page).toHaveURL(/\/id\/bookings\/SG/);
  await expect(page.getByText('Akan datang').first()).toBeVisible();

  await page.getByRole('button', { name: 'Batalkan pesanan' }).click();
  const confirm = page.getByRole('button', { name: 'Ya, batalkan pesanan' });
  await expect(confirm).toBeDisabled();
  await page.getByLabel('Saya tidak ingin memberi alasan').check();
  await confirm.click();
  await expect(page.getByText('Alasan: Tidak disebutkan')).toBeVisible();

  await page.goto('/id/bookings');
  await expect(page.getByRole('heading', { name: 'Rekap pembatalan' })).toBeVisible();
});

test('filter daftar pesanan per jenis dan status', async ({ page }) => {
  await page.goto('/id/bookings');
  const cards = page.locator('main a[href*="/bookings/SGDEMO"]');
  await expect(cards).toHaveCount(7);
  await page.getByRole('button', { name: /^Kereta/ }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole('button', { name: /^Dibatalkan/ }).click();
  await expect(page.getByText('Tidak ada pesanan yang cocok')).toBeVisible();
});

test('ubah jadwal pesanan demo', async ({ page }) => {
  await page.goto('/id/bookings/SGDEMO01');
  await page.getByRole('button', { name: 'Ubah jadwal' }).click();
  const d = new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10);
  await page.locator('#new-date').fill(d);
  await page.getByRole('button', { name: 'Konfirmasi tanggal baru' }).click();
  await expect(page.getByText('Jadwal diubah dari')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ubah jadwal' })).toHaveCount(0);
});

test('URL ngawur menampilkan 404 noindex', async ({ page }) => {
  await page.goto('/en/tidak/ada');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
});
