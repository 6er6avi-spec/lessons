const { test, expect } = require('@playwright/test');

test('user can create and edit a task and attach a file from the interface', async ({ page }) => {
  const tasks = [];
  const uploaded = [];
  let nextId = 7001;

  await page.route('**/api/tasks**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const pathname = url.pathname;
    const method = request.method();

    if (pathname === '/api/tasks/categories' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    }

    if (pathname === '/api/tasks' && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(tasks) });
    }

    if (pathname === '/api/tasks' && method === 'POST') {
      const input = request.postDataJSON();
      const task = {
        id: nextId++,
        key: `TT-${nextId - 1}`,
        title: input.title,
        description: input.description,
        project: input.project,
        assignee: input.assignee,
        status: input.status,
        price: input.price,
        currency: 'USDT',
        created_at: new Date().toISOString()
      };
      tasks.push(task);
      return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(task) });
    }

    const attachmentMatch = pathname.match(/^\/api\/tasks\/(\d+)\/attachments$/);
    if (attachmentMatch && method === 'POST') {
      uploaded.push({ taskId: Number(attachmentMatch[1]), bytes: request.postDataBuffer()?.length || 0 });
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ id: uploaded.length, original_name: 'tiny.png' })
      });
    }

    const taskMatch = pathname.match(/^\/api\/tasks\/(\d+)$/);
    if (taskMatch) {
      const task = tasks.find(item => item.id === Number(taskMatch[1]));
      if (!task) return route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ error: 'Task not found' }) });
      if (method === 'GET') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(task) });
      }
      if (method === 'PUT') {
        Object.assign(task, request.postDataJSON());
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(task) });
      }
    }

    return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
  });

  await page.goto('/');
  await expect(page.locator('#taskList')).toContainText('Задач не найдено');

  await page.locator('#newTaskButton').click();
  await expect(page.locator('#taskForm')).toBeVisible();
  await expect(page.locator('#status')).toHaveValue('Новая');

  await page.locator('#title').fill('Автотест: новая задача');
  await page.locator('#description').fill('Создано браузерным тестом');
  await page.locator('#project').selectOption('TT');
  await page.locator('#attachmentInput').setInputFiles({
    name: 'tiny.png',
    mimeType: 'image/png',
    buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  });

  await page.getByRole('button', { name: 'Сохранить' }).click();
  await expect(page.locator('#taskList .task-card')).toContainText('Автотест: новая задача');
  expect(uploaded).toHaveLength(1);
  expect(uploaded[0].taskId).toBe(7001);
  expect(uploaded[0].bytes).toBeGreaterThan(0);

  await page.locator('[data-edit-id="7001"]').click();
  await expect(page.locator('#taskForm')).toBeVisible();
  await expect(page.locator('#title')).toHaveValue('Автотест: новая задача');
  await page.locator('#title').fill('Автотест: задача изменена');
  await page.locator('#status').selectOption({ label: 'В работе' });
  await page.getByRole('button', { name: 'Сохранить' }).click();

  await expect(page.locator('#taskList .task-card')).toContainText('Автотест: задача изменена');
  await expect(page.locator('#taskList .task-card')).toContainText('В работе');
});
