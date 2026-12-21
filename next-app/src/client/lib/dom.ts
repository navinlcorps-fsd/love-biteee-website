// Typed DOM lookups shared by the browser scripts (bundled into each script that imports them).

/** First match, or null. */
export function q<T extends Element = HTMLElement>(sel: string, root?: ParentNode | null): T | null {
  return (root || document).querySelector<T>(sel);
}
/** First match for an element the page always has. Throws (as the old scripts did) when it is missing. */
export function need<T extends Element = HTMLElement>(sel: string, root?: ParentNode | null): T {
  const el = (root || document).querySelector<T>(sel);
  if (!el) throw new Error('Missing element: ' + sel);
  return el;
}
/** All matches as an array. */
export function qa<T extends Element = HTMLElement>(sel: string, root?: ParentNode | null): T[] {
  return Array.from((root || document).querySelectorAll<T>(sel));
}
/** Element by id the page always has. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error('Missing element: #' + id);
  return el as T;
}

export type Kid = Node | string | number | null | undefined | false | Kid[];
export type Attrs = Record<string, string | ((this: HTMLElement, ev: Event) => void)>;
/** Builds an element: 'class' sets className, a function sets the on… property, anything else is an attribute. Null and false children are skipped. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs?: Attrs | null, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  const a = attrs || {};
  for (const k in a) {
    const v = a[k];
    if (k === 'class') e.className = v as string;
    else if (typeof v === 'function') (e as unknown as Record<string, unknown>)[k] = v;
    else e.setAttribute(k, v);
  }
  const add = (c: Kid): void => {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(add); return; }
    e.append(typeof c === 'object' ? c : document.createTextNode(String(c)));
  };
  kids.forEach(add);
  return e;
}
