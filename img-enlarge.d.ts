export interface ImgEnlargeChangeDetail {
	/** Zero-based position in the collection snapshot. */
	index: number;
	total: number;
	element: ImgEnlargeElement;
	/** Original authored image for the selected slide. */
	image: HTMLImageElement;
}

export interface ImgEnlargeErrorDetail {
	error: Error;
	phase: 'configuration' | 'open' | 'load';
	element: ImgEnlargeElement;
}

/**
 * Each unnamed wrapper is an isolated gallery of its authored images.
 * Matching nonempty name attributes connect individual wrappers or groups.
 * Configure labels in inline script[type="application/json"][data-img-enlarge-config].
 * An empty marker sets page defaults; a value targets that gallery name.
 * The JSON accepts a flat label object or language-keyed dictionaries;
 * individual attributes override named labels, page labels, and built-in defaults,
 * in that order, per label. Native lang selects authored language dictionaries,
 * not automatic translation; flat label objects apply independently of lang.
 * Lookup uses the closest [lang], including this wrapper, then the owner
 * document's root language; an empty value stops lookup. Tags are canonicalized
 * and matched case-insensitively, with more specific matches overriding parent
 * language labels per key. Missing matches retain lower-precedence labels.
 * Invalid nonempty tags during dictionary selection emit a configuration error.
 * Valid wrapper lang changes relabel existing UI in a microtask without closing
 * the viewer, replacing image nodes, changing selection, or moving focus.
 * Ancestor language or shared JSON edits require refresh(), closing the viewer.
 * Authored images stay in light DOM.
 * Open-label templates replace {name} with each authored image's accessible name.
 * Refresh after changing image names or referenced label text.
 * Explicit src/srcset override enclosing image links; otherwise image links
 * take precedence over inferred responsive candidates and the authored source.
 * The viewer preserves each authored image's referrerpolicy and crossorigin.
 */
export class ImgEnlargeElement extends HTMLElement {
	static readonly observedAttributes: string[];
	/** Authored attribute values, not resolved defaults. Null removes an override. */
	src: string | null;
	srcset: string | null;
	sizes: string | null;
	caption: string | null;
	name: string | null;
	controls: 'auto' | 'buttons' | null;
	/** Native boolean-attribute presence; false removes the attribute. */
	force: boolean;
	openLabel: string | null;
	dialogLabel: string | null;
	closeLabel: string | null;
	previousLabel: string | null;
	nextLabel: string | null;
	retryLabel: string | null;
	loadingMessage: string | null;
	errorMessage: string | null;
	positionMessage: string | null;
	/** Complete status template containing {position} and {message}. */
	statusMessage: string | null;
	/** Fallback for {name} in a custom opener template. */
	imageLabel: string | null;
	/** Complete default opener label when the authored image has no name. */
	unnamedLabel: string | null;
	/** @deprecated Use loadingMessage. Removed in the next major release. */
	loadingLabel: string | null;
	/** @deprecated Use errorMessage. Removed in the next major release. */
	errorLabel: string | null;
	/** @deprecated Use positionMessage. Removed in the next major release. */
	positionLabel: string | null;
	readonly state: 'idle' | 'inactive' | 'ready' | 'open' | 'error';
	connectedCallback(): void;
	disconnectedCallback(): void;
	attributeChangedCallback(
		name: string,
		previous: string | null,
		value: string | null,
	): void;
	/** Reread markup, labels, and language; close the viewer and retain opener focus. */
	refresh(): void;
	/** Open at the first authored image when enlargement is useful or force is present. */
	open(): void;
	/** Close and restore focus immediately; remove inert exit visuals after CSS transitions. */
	close(): void;
	/** Stop at the last image; do not wrap. */
	next(): void;
	/** Stop at the first image; do not wrap. */
	previous(): void;
}

export interface ImgEnlargeEventMap {
	'img-enlarge:open': CustomEvent<ImgEnlargeChangeDetail>;
	'img-enlarge:change': CustomEvent<ImgEnlargeChangeDetail>;
	'img-enlarge:close': CustomEvent<Record<string, never>>;
	'img-enlarge:error': CustomEvent<ImgEnlargeErrorDetail>;
}

declare global {
	interface HTMLElementTagNameMap {
		'img-enlarge': ImgEnlargeElement;
	}
	interface HTMLElementEventMap extends ImgEnlargeEventMap {}
	interface DocumentEventMap extends ImgEnlargeEventMap {}
}
