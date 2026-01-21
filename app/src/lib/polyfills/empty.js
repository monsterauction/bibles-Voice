/**
 * Empty polyfill for Node.js modules in browser context
 * Used by Turbopack to resolve 'fs' and 'path' imports from WASM packages
 *
 * Created: browneyes07 session - Jan 2026
 */

// fs module stubs
export const readFile = () => {};
export const readFileSync = () => {};
export const writeFile = () => {};
export const writeFileSync = () => {};
export const existsSync = () => false;
export const mkdirSync = () => {};
export const readdirSync = () => [];
export const statSync = () => ({});
export const unlinkSync = () => {};

// path module stubs
export const join = (...args) => args.join('/');
export const resolve = (...args) => args.join('/');
export const dirname = (p) => p.split('/').slice(0, -1).join('/');
export const basename = (p) => p.split('/').pop();
export const extname = (p) => {
  const parts = p.split('.');
  return parts.length > 1 ? '.' + parts.pop() : '';
};
export const normalize = (p) => p;
export const isAbsolute = () => false;
export const relative = (from, to) => to;
export const parse = (p) => ({ root: '', dir: '', base: '', ext: '', name: '' });
export const format = () => '';
export const sep = '/';
export const delimiter = ':';

export default {};
