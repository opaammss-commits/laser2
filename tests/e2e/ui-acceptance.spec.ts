import { expect, test } from '@playwright/test';

test.describe('LaserCalc UI browser acceptance', () => {
  test('keeps the application within common desktop and narrow viewport widths', async ({ page }) => {
    for (const width of [1440, 1280, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await expect(page.getByRole('heading', { name: 'داشبورد کارگاه' })).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
      }));
      expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
    }
  });

  test('opens and closes the mobile navigation with Escape and selection', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const openButton = page.getByRole('button', { name: 'باز کردن منو' });
    await openButton.click();
    const menu = page.getByRole('dialog', { name: 'منوی اصلی' });
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);

    await openButton.click();
    await menu.getByRole('button', { name: /مدیریت سفارش‌ها/ }).click();
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'مدیریت سفارش‌ها' })).toBeVisible();
  });

  test('switches between dark and light themes', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const root = page.locator('html');
    await expect(root).toHaveClass(/dark/);
    await page.getByRole('button', { name: /حالت روشن/ }).click();
    await expect(root).not.toHaveClass(/dark/);
    await page.getByRole('button', { name: /حالت تیره/ }).click();
    await expect(root).toHaveClass(/dark/);
  });

  test('supports keyboard zoom and reset in the DXF viewer', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: 'محاسبه فایل DXF' }).click();
    const canvas = page.getByRole('region', { name: /پیش‌نمایش DXF/ });
    await expect(canvas).toBeVisible();
    await canvas.focus();
    await page.keyboard.press('+');
    await expect(page.getByText('125%', { exact: true })).toBeVisible();
    await page.keyboard.press('Home');
    await expect(page.getByText('100%', { exact: true })).toBeVisible();
  });

  test('shows a useful empty state when a customer search has no matches', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    const search = page.getByRole('textbox', { name: /جستجو/ });
    await search.fill('مشتری‌ای که وجود ندارد');
    await expect(page.getByText('مشتری‌ای مطابق جستجو پیدا نشد')).toBeVisible();
  });
});
