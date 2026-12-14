import { test, expect } from '@playwright/test';
import { serveDemo } from './demo-fixture.js';

test('demo tabs preserve the open viewer, image and focus across presentation changes', async ({
	page,
}) => {
	await serveDemo(page, { tabs: true });
	await page.goto('http://code-demo.test/demo/index.html');
	const toggle = page.locator('#demo-tabs-controls button');
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	const example = page.locator('#basic-example');
	await example
		.getByRole('tab', { name: 'Live example', exact: true })
		.click();
	await example.locator('.img-enlarge-trigger').click();
	const close = example.locator('dialog [data-action="close"]');
	await expect(close).toBeFocused();
	await example.locator('img-enlarge').evaluate((element) => {
		window.retainedViewer = element.querySelector('dialog');
		window.retainedSlide = element.querySelector('dialog img');
		window.retainedClose = document.activeElement;
	});
	for (const on of [false, true]) {
		await toggle.evaluate((button) => button.click());
		await expect(toggle).toHaveAttribute('aria-pressed', String(on));
		await expect(close).toBeFocused();
		expect(
			await example.locator('img-enlarge').evaluate((element) => ({
				dialog:
					element.querySelector('dialog') === window.retainedViewer,
				image:
					element.querySelector('dialog img') ===
					window.retainedSlide,
				focus: document.activeElement === window.retainedClose,
				state: element.state,
			})),
		).toEqual({ dialog: true, image: true, focus: true, state: 'open' });
	}
	await page.keyboard.press('Escape');
	await expect(example.locator('.img-enlarge-trigger')).toBeFocused();
});
