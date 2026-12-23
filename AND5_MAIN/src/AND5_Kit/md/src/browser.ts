// The part of @and5/md that works in a browser: import from '@and5/md/browser'. No module of Node.js.
// The bundler of the page makes the files. Mermaid is not included: the page draws the diagrams itself.
export { renderPage, type PageOptions } from './page.ts';
export { renderMarkdown } from './render.ts';
export type { MdOptions, MdResult } from './types.ts';
