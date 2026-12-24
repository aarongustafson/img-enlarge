import { test, expect } from '@playwright/test';
import { serveDemo } from './demo-fixture.js';

test('French examples keep the English Copy control separate from French code', async ({
	page,
}) => {
	await serveDemo(page);
	await page.goto('http://code-demo.test/demo/labels-flat.html');
	const panel = page.locator('micro-lighter');
	const copy = panel.locator('[part="copy-button"]');
	await expect(copy).toBeVisible();
	await expect(copy).toHaveAccessibleName('Copy');
	await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
	await expect(panel).toHaveAttribute('lang', 'en');
	await expect(panel.locator('pre')).toHaveAttribute('lang', 'fr');
	expect(
		await copy.evaluate(
			(button) => button.getRootNode().host.closest('[lang]').lang,
		),
	).toBe('en');
	await copy.focus();
	await page.keyboard.press('Enter');
	await expect(copy).toHaveText('Copied');
	await expect
		.poll(() => page.evaluate(() => window.copiedSnippet))
		.toContain('Un vélo rouge avec un panier.');
});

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
