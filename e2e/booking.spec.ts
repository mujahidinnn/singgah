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
  await expect(cards).toHaveCount(8);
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

test('bandingkan hotel', async ({ page }) => {
  await page.goto('/id/hotels/search');
  const boxes = page.getByRole('checkbox', { name: 'Bandingkan' });
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await page.getByRole('button', { name: /^Bandingkan \(2\/3\)/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Bandingkan hotel' });
  await expect(dialog.getByRole('table')).toBeVisible();
  await expect(dialog.getByRole('columnheader')).toHaveCount(3);
});

test('check-in online lalu boarding pass', async ({ page }) => {
  await page.goto('/id/bookings/SGDEMO02');
  await page.getByRole('button', { name: /Check-in online/ }).first().click();
  const free = page.locator('button[aria-label^="Kursi"]:not([disabled])');
  await free.nth(0).click();
  await free.nth(1).click();
  await page.getByRole('button', { name: 'Konfirmasi check-in' }).click();
  await expect(page.getByLabel(/^Boarding pass/)).toHaveCount(2);
});

test('ulasan untuk pesanan selesai', async ({ page }) => {
  await page.goto('/id/bookings/SGDEMO08');
  await page.getByText('★').nth(3).click();
  await page.getByRole('button', { name: 'Kirim ulasan' }).click();
  await expect(page.getByRole('img', { name: '4/5' })).toBeVisible();
});

test('garis waktu dan palet pencarian', async ({ page }) => {
  await page.goto('/id/trips');
  await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('kuta beach');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/id\/hotels\/kuta-beach-inn/);
});
