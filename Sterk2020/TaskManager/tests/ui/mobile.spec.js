const { test, expect } = require('@playwright/test');

test('mobile board switches between status columns and exposes quick actions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/tasks**', async route => {
    if (route.request().method() === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([{
          id: 8123,
          key: 'TT-8123',
          title: 'Мобильная проверка',
          description: 'Проверка карточки на телефоне',
          project: 'TT',
          assignee: 'Андрей',
          status: 'Новая',
          priority: 'Обычная',
          created_at: new Date().toISOString()
        }])
      });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
  });

  await page.goto('/');
  await expect(page.locator('#mobileStatusTabs button')).toHaveCount(6);
  await expect(page.locator('#taskBoard .kanban-column[data-drop-status="Новая"]')).toBeVisible();
  await expect(page.locator('#taskBoard .kanban-column[data-drop-status="В работе"]')).toBeHidden();

  await page.locator('#mobileStatusTabs button[data-mobile-status="В работе"]').click();
  await expect(page.locator('#taskBoard .kanban-column[data-drop-status="В работе"]')).toBeVisible();
  await expect(page.locator('#taskBoard .kanban-column[data-drop-status="Новая"]')).toBeHidden();

  await expect(page.locator('#mobileBottomBar')).toBeVisible();
  await page.locator('#mobileBottomBar [data-mobile-action="create"]').click();
  await expect(page.locator('#taskForm')).toBeVisible();
  await expect(page.locator('#taskForm')).toHaveCSS('position', 'fixed');
  await expect(page.locator('#mobileBottomBar')).toBeHidden();
  const formBox = await page.locator('#taskForm').boundingBox();
  expect(formBox.width).toBeGreaterThanOrEqual(390);
});
