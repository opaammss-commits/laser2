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

  test('renders every primary screen without uncaught browser errors', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto('/');

    const sections = [
      ['محاسبه و نمایش DXF', 'محاسبه و نمایش DXF'],
      ['مدیریت سفارش‌ها', 'مدیریت سفارش‌ها'],
      ['مدیریت دستگاه‌ها', 'مدیریت دستگاه‌ها'],
      ['مدیریت مشتریان', 'مدیریت مشتریان'],
      ['مدیریت مواد و انبار', 'مدیریت مواد و انبار'],
      ['مدیریت مالی', 'مدیریت مالی'],
    ] as const;

    for (const [navigationLabel, heading] of sections) {
      await page.getByRole('button', { name: new RegExp(navigationLabel) }).click();
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    }
    expect(pageErrors).toEqual([]);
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

  test('keeps Persian RTL document semantics and changes the application surface in both themes', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const appSurface = page.locator('#root > div');
    const darkSurface = await appSurface.evaluate((element) => getComputedStyle(element).backgroundColor);
    await page.getByRole('button', { name: /حالت روشن/ }).click();
    const lightSurface = await appSurface.evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(lightSurface).not.toBe(darkSurface);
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

  test('supports wheel zoom, pointer panning, and zoom bounds in the DXF viewer', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: 'محاسبه فایل DXF' }).click();
    const canvas = page.getByRole('region', { name: /پیش‌نمایش DXF/ });
    await canvas.hover();
    await page.mouse.wheel(0, -120);
    await expect(page.getByText('112%', { exact: true })).toBeVisible();

    const drawing = canvas.locator('div.w-full.h-full.flex.items-center.justify-center');
    const before = await drawing.evaluate((element) => getComputedStyle(element).transform);
    const bounds = await canvas.boundingBox();
    if (!bounds) throw new Error('DXF canvas has no visible bounds');
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width / 2 + 40, bounds.y + bounds.height / 2 + 25);
    await page.mouse.up();
    const after = await drawing.evaluate((element) => getComputedStyle(element).transform);
    expect(after).not.toBe(before);

    const zoomIn = page.getByRole('button', { name: 'بزرگ‌نمایی' });
    await zoomIn.evaluate((button) => {
      for (let i = 0; i < 20; i++) (button as HTMLButtonElement).click();
    });
    await expect(page.getByText('600%', { exact: true })).toBeVisible();
    const zoomOut = page.getByRole('button', { name: 'کوچک‌نمایی' });
    await zoomOut.evaluate((button) => {
      for (let i = 0; i < 30; i++) (button as HTMLButtonElement).click();
    });
    await expect(page.getByText('35%', { exact: true })).toBeVisible();
  });

  test('shows the no-results state for an order search', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت سفارش‌ها/ }).click();
    await page.getByRole('textbox', { name: 'جستجو در سفارش‌ها' }).fill('سفارش غیرواقعی');
    await expect(page.getByText('سفارشی مطابق فیلتر پیدا نشد')).toBeVisible();
  });

  test('opens and closes the customer history drawer with Escape and restores focus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    const customerButton = page.getByRole('button', { name: 'مهدی رضایی', exact: true });
    await customerButton.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(customerButton).toBeFocused();
  });

  test('shows a useful empty state when a customer search has no matches', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    const search = page.getByRole('textbox', { name: /جستجو/ });
    await search.fill('مشتری‌ای که وجود ندارد');
    await expect(page.getByText('مشتری پیدا نشد')).toBeVisible();
  });
});
