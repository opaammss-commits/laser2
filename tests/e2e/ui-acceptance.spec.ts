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
    page.on('console', (message) => {
      if (message.type() === 'error') pageErrors.push(message.text());
    });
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
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    }

    await page.getByRole('button', { name: /حالت روشن/ }).click();
    for (const [navigationLabel, heading] of sections) {
      await page.getByRole('button', { name: new RegExp(navigationLabel) }).click();
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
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

    const contrastRatio = async () => appSurface.locator('h1').evaluate((element) => {
      const parse = (value: string) => value.match(/[\d.]+/g)!.slice(0, 3).map(Number);
      const luminance = (value: string) => {
        const [r, g, b] = parse(value).map((channel) => {
          const normalized = channel / 255;
          return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const foreground = luminance(getComputedStyle(element).color);
      const background = luminance(getComputedStyle(element.closest('#root > div')!).backgroundColor);
      return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
    });
    expect(await contrastRatio()).toBeGreaterThanOrEqual(4.5);
    await page.getByRole('button', { name: /حالت تیره/ }).click();
    expect(await contrastRatio()).toBeGreaterThanOrEqual(4.5);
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

  test('uses the clearly marked default machine in the DXF calculator', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت دستگاه‌ها/ }).click();
    const defaultMachine = page.getByRole('heading', { name: 'لیزر CO2 مدل 1390 (اصلی)' });
    await expect(defaultMachine).toBeVisible();
    await expect(page.getByText('دستگاه پیش‌فرض', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'محاسبه فایل DXF' }).click();
    await expect(page.getByLabel('دستگاه لیزر')).toHaveValue('m-1');
  });

  test('handles a DXF screen with no machines or materials and keeps sample selection available', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/tests/fixtures/no-machines.html');
    await expect(page.getByText('هنوز دستگاهی تعریف نشده است؛ می‌توانید پیش‌نمایش را ببینید، اما انتخاب دستگاه در دسترس نیست.')).toBeVisible();
    await expect(page.getByLabel('دستگاه لیزر')).toBeDisabled();
    await expect(page.getByLabel('نوع متریال')).toBeDisabled();
    await expect(page.getByText('متریالی در انبار ثبت نشده است؛ ابتدا از بخش انبار یک متریال اضافه کنید.')).toBeVisible();
    await expect(page.getByText('نمونه‌های آماده:')).toBeVisible();
    await page.getByRole('button', { name: /استند رومیزی/ }).click();
    await expect(page.getByRole('img', { name: 'پیش‌نمایش فقط‌خواندنی فایل desktop-stand-acrylic-240x180.dxf' })).toBeVisible();
  });

  test('shows the no-results state for an order search', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت سفارش‌ها/ }).click();
    await page.getByRole('textbox', { name: 'جستجو در سفارش‌ها' }).fill('سفارش غیرواقعی');
    await expect(page.getByText('سفارشی مطابق فیلتر پیدا نشد')).toBeVisible();
  });

  test('closes the customer history drawer with Escape and restores focus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    const customerButton = page.getByRole('button', { name: 'مهدی رضایی', exact: true });
    await customerButton.click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    await expect(customerButton).toBeFocused();
  });

  test('dismisses the customer history drawer when clicking outside its panel', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    await page.getByRole('button', { name: 'مهدی رضایی', exact: true }).click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    const panel = await drawer.boundingBox();
    if (!panel) throw new Error('Customer history drawer has no visible bounds');
    const viewport = page.viewportSize();
    if (!viewport) throw new Error('Browser viewport size is unavailable');
    const outsideX = panel.x > viewport.width / 2 ? 40 : viewport.width - 40;
    await page.mouse.click(outsideX, 300);
    await expect(drawer).toHaveCount(0);
  });

  test('keeps keyboard focus inside the customer history drawer', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    const trigger = page.getByRole('button', { name: 'مهدی رضایی', exact: true });
    await trigger.click();
    const drawer = page.getByRole('dialog');
    const closeButton = drawer.getByRole('button', { name: 'بستن' });
    await expect(closeButton).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(closeButton).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(closeButton).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('validates whitespace-only order descriptions before saving', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت سفارش‌ها/ }).click();
    await page.getByRole('button', { name: 'ثبت سفارش جدید' }).click();
    const dialog = page.getByRole('dialog');
    const description = dialog.getByLabel('شرح سفارش');
    await description.fill('   ');
    await dialog.getByRole('button', { name: 'ثبت سفارش' }).click();
    await expect(dialog).toBeVisible();
    await expect.poll(() => description.evaluate((element) => (element as HTMLTextAreaElement).validationMessage))
      .toContain('شرح سفارش نمی‌تواند فقط شامل فاصله باشد.');
  });

  test('creates a long-named customer, preserves LTR phone display, and shows empty order history', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    await page.getByRole('button', { name: 'افزودن مشتری' }).click();
    const dialog = page.getByRole('dialog');
    const longName = 'مجموعه تولیدی و طراحی محصولات چوبی و دکوراتیو با نام آزمایشی بسیار طولانی برای تست نمایش صحیح';
    const phone = '09120000000';
    await dialog.getByLabel('نام و نام خانوادگی / مجموعه').fill(longName);
    await dialog.getByLabel('شماره تماس').fill(phone);
    const invalidFields = await dialog.locator('form').evaluate((element) => {
      const form = element as HTMLFormElement;
      return Array.from(form.elements)
        .filter((element) => element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)
        .filter((element) => !element.checkValidity())
        .map((element) => ({
          label: element.getAttribute('aria-label') || element.id,
          value: element.value,
          validationMessage: element.validationMessage,
          pattern: element.getAttribute('pattern'),
          maxLength: element.getAttribute('maxlength'),
        }));
    });
    expect(invalidFields).toEqual([]);
    await dialog.getByRole('button', { name: 'ذخیره' }).click();
    await expect(dialog).toHaveCount(0);
    const customerButton = page.getByText(longName, { exact: true });
    await expect(customerButton).toBeVisible();
    await expect(page.locator('td[dir="ltr"]').filter({ hasText: phone })).toBeVisible();
    await customerButton.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('سفارشی برای این مشتری ثبت نشده است.')).toBeVisible();
  });

  test('keeps customer data when a destructive deletion is cancelled', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    const customerButton = page.getByRole('button', { name: 'زهرا کریمی', exact: true });
    await expect(customerButton).toBeVisible();
    await page.getByRole('button', { name: 'حذف مشتری زهرا کریمی' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'انصراف' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(customerButton).toBeVisible();
  });

  test('shows empty remnant and consumption history states for a material without records', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مواد و انبار/ }).click();
    await page.getByRole('button', { name: 'تخته سه‌لایی توس ۴ میل', exact: true }).click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expect(drawer.getByText('هنوز تکه باقی‌مانده‌ای برای این متریال ثبت نشده است.')).toBeVisible();
    await expect(drawer.getByText('سابقه‌ای ثبت نشده است.')).toBeVisible();
  });

  test('updates order status and filters the table by the new status', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت سفارش‌ها/ }).click();
    const status = page.getByLabel('تغییر وضعیت سفارش LC-1405-105');
    await status.selectOption('completed');
    await expect(status).toHaveValue('completed');
    const filters = page.getByRole('group', { name: 'فیلتر وضعیت سفارش‌ها' });
    await filters.getByRole('button', { name: /تکمیل شده/ }).click();
    await expect(page.getByText('LC-1405-105')).toBeVisible();
    await expect(page.getByText('LC-1405-101')).toHaveCount(0);
  });

  test('rejects whitespace-only material names and finance transaction titles', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مواد و انبار/ }).click();
    await page.getByRole('button', { name: /افزودن متریال جدید/ }).click();
    const materialDialog = page.getByRole('dialog');
    const materialName = materialDialog.getByLabel('نام متریال');
    await materialName.fill('   ');
    expect(await materialName.evaluate((element) => (element as HTMLInputElement).checkValidity())).toBe(false);
    await page.keyboard.press('Escape');
    await expect(materialDialog).toHaveCount(0);

    await page.getByRole('button', { name: /مدیریت مالی/ }).click();
    await page.getByRole('button', { name: /ثبت هزینه/ }).click();
    const financeDialog = page.getByRole('dialog');
    const transactionTitle = financeDialog.getByLabel('عنوان تراکنش');
    await transactionTitle.fill('   ');
    expect(await transactionTitle.evaluate((element) => (element as HTMLInputElement).checkValidity())).toBe(false);
    const amount = financeDialog.getByLabel('مبلغ (تومان)');
    await amount.fill('0');
    expect(await amount.evaluate((element) => (element as HTMLInputElement).checkValidity())).toBe(false);
    await amount.fill('999999991000');
    expect(await amount.evaluate((element) => (element as HTMLInputElement).checkValidity())).toBe(true);

    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /مدیریت دستگاه‌ها/ }).click();
    await page.getByRole('button', { name: /افزودن دستگاه/ }).click();
    const machineDialog = page.getByRole('dialog');
    const machineWidth = machineDialog.getByLabel('عرض میز کار (cm)');
    await machineWidth.fill('0');
    expect(await machineWidth.evaluate((element) => (element as HTMLInputElement).checkValidity())).toBe(false);
  });

  test('shows the no-orders empty state after all mock orders are deleted', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت سفارش‌ها/ }).click();
    for (let i = 0; i < 6; i++) {
      await page.getByRole('button', { name: /حذف سفارش/ }).first().click();
      const confirmation = page.getByRole('dialog');
      await confirmation.getByRole('button', { name: 'بله، حذف شود' }).click();
    }
    await expect(page.getByText('هنوز سفارشی ثبت نشده است')).toBeVisible();
  });

  test('filters inventory to low-stock materials', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مواد و انبار/ }).click();
    const filters = page.getByRole('group', { name: 'فیلتر وضعیت موجودی' });
    await filters.getByRole('button', { name: /کم‌موجودی/ }).click();
    await expect(page.getByText('پلکسی‌گلاس مشکی براق ۳ میل')).toBeVisible();
    await expect(page.getByText('MDF خام ۳ میل')).toHaveCount(0);
  });

  test('closes a modal when its backdrop is clicked', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    const trigger = page.getByRole('button', { name: 'افزودن مشتری' });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.getByTestId('modal-backdrop').click({ position: { x: 10, y: 300 } });
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('traps modal keyboard focus, closes with Escape, and restores the trigger focus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مشتریان/ }).click();
    const trigger = page.getByRole('button', { name: 'افزودن مشتری' });
    await trigger.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Tab');
    const focusState = await dialog.evaluate((element) => ({
      inside: element.contains(document.activeElement),
      visible: document.activeElement?.matches(':focus-visible') ?? false,
    }));
    expect(focusState.inside).toBe(true);
    expect(focusState.visible).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('creates a long-named material without introducing horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /مدیریت مواد و انبار/ }).click();
    await page.getByRole('button', { name: /افزودن متریال جدید/ }).click();
    const dialog = page.getByRole('dialog');
    const longName = 'ورق MDF روکش‌دار بسیار بلند برای آزمایش چیدمان جدول انبار و جلوگیری از بیرون‌زدگی محتوا';
    await dialog.getByLabel('نام متریال').fill(longName);
    await dialog.getByRole('button', { name: 'ذخیره متریال' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText(longName, { exact: true })).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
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
