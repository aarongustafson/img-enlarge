import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const readCatalog = () =>
	JSON.parse(readFileSync('examples/catalog.json', 'utf8'));

it('keeps the French-page navigation label in each English shell language', () => {
	for (const file of ['index', 'esm', 'unpkg']) {
		const page = new DOMParser().parseFromString(
			readFileSync(`demo/${file}.html`, 'utf8').replace(
				/<link\b[^>]*>/g,
				'',
			),
			'text/html',
		);
		expect(page.documentElement.lang).toBe('en');
		expect(
			page
				.querySelector('nav a[href="./labels-flat.html"]')
				.textContent.trim(),
		).toBe('Single-language labels');
	}
});

it('preserves every enlargement configuration and declares its complete image asset closure', () => {
	const catalog = readCatalog();
	expect(catalog.examples.map(({ id }) => id)).toEqual([
		'basic-example',
		'force-example',
		'linked-image-example',
		'responsive-image-example',
		'picture-example',
		'explicit-source-example',
		'viewer-srcset-example',
		'attributes-example',
		'rewrite-labels-example',
		'translate-labels-example',
		'unnamed-gallery-example',
		'product-example',
		'javascript-controls-example',
		'styling-example',
		'gallery-styling-example',
		'hide-disabled-example',
		'manual-registration',
		'automatic-registration',
		'shared-labels-example',
	]);
	expect(
		catalog.examples.filter(({ storybook }) => storybook !== false),
	).toHaveLength(16);
	for (const { file, output } of catalog.assets) {
		expect(readFileSync(output)).toEqual(readFileSync(`examples/${file}`));
	}
	expect(catalog.assets.map(({ output }) => output).sort()).toEqual(
		[
			'bicycle',
			'bicycle-basket',
			'bicycle-wheel',
			'mountains',
			'mountains-large',
		]
			.map((name) => `examples/assets/${name}.svg`)
			.sort(),
	);
	const get = (id) => catalog.examples.find((example) => example.id === id);
	const responsive = document.createElement('template');
	responsive.innerHTML = get('viewer-srcset-example').html;
	expect(
		responsive.content.querySelector('img-enlarge').getAttribute('srcset'),
	).toContain('../examples/assets/mountains-large.svg?viewer=large 1200w');
	expect(responsive.content.querySelector('img').getAttribute('sizes')).toBe(
		'192px',
	);
	expect(get('translate-labels-example').lang).toBe('fr-CA');
	expect(get('translate-labels-example').html).toContain('"fr-CA"');
	expect(get('translate-labels-example').html).toContain(
		'Agrandir le paysage',
	);
	expect(get('gallery-styling-example').styles).toContain(
		'prefers-reduced-motion: reduce',
	);
	expect(get('shared-labels-example').storybook).toBe(false);
	const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
	expect(pkg.exports['./examples/catalog.json']).toBe(
		'./examples/catalog.json',
	);
	for (const { output } of catalog.assets)
		expect(pkg.files).toContain(output);
});

it('keeps the fully French page and prevents duplicated CDN source markup', () => {
	const catalog = readCatalog();
	const french = new DOMParser().parseFromString(
		readFileSync('demo/labels-flat.html', 'utf8').replace(
			/<link\b[^>]*>/g,
			'',
		),
		'text/html',
	);
	expect(french.documentElement.lang).toBe('fr');
	expect(french.querySelector('micro-lighter').lang).toBe('en');
	expect(french.querySelector('pre').lang).toBe('fr');
	expect(french.querySelector('.skip-link').textContent).toBe(
		'Aller aux exemples',
	);
	expect(
		french
			.querySelector('#demo-tabs-controls button')
			.getAttribute('aria-label'),
	).toBe('Utiliser des onglets pour les exemples');
	expect(
		french.querySelector('[data-img-enlarge-config]').textContent,
	).toContain('Fermer');
	for (const id of ['manual-registration', 'automatic-registration']) {
		const example = catalog.examples.find((entry) => entry.id === id);
		const template = document.createElement('template');
		template.innerHTML = example.sources.map(({ code }) => code).join('\n');
		expect(template.content.querySelectorAll('img-enlarge')).toHaveLength(
			1,
		);
		expect(
			template.content.querySelector('img').getAttribute('src'),
		).toMatch(/^\.\.\/examples\/assets\/.+\.svg$/);
	}
	const linked = catalog.examples.find(
		({ id }) => id === 'translate-labels-example',
	);
	const description = document.createElement('template');
	description.innerHTML = linked.description;
	expect(
		new URL(
			description.content.querySelector('a').getAttribute('href'),
			'https://storybook.example/iframe.html',
		).href,
	).toBe(
		'https://aarongustafson.github.io/img-enlarge/demo/labels-flat.html',
	);
});
