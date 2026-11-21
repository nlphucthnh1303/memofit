const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
process.env.NODE_ENV = 'test';

const Layer = require('router/lib/layer');
const originalLayer = Layer;

function PatchedLayer(layerPath, options, fn) {
  const layer = new originalLayer(layerPath, options, fn);
  layer.mountpath = layerPath;
  return layer;
}
PatchedLayer.prototype = originalLayer.prototype;
require.cache[require.resolve('router/lib/layer')].exports = PatchedLayer;

const app = require('../app');
const swaggerSpec = require('./index');

const mountedRoutes = new Set();

function walk(stack, basePath = '') {
  for (const layer of stack) {
    if (layer.route) {
      const routePath = layer.route.path === '/' ? '' : layer.route.path;
      const fullPath = (basePath + routePath).replace(/\/+/g, '/');
      if (fullPath.startsWith('/api/v1')) {
        let stripped = fullPath.slice('/api/v1'.length);
        if (!stripped.startsWith('/')) {
          stripped = '/' + stripped;
        }
        const docPath = stripped.replace(/:([a-zA-Z0-9_]+)/g, '{$1}');
        for (const method of Object.keys(layer.route.methods)) {
          mountedRoutes.add(`${method.toUpperCase()} ${docPath}`);
        }
      }
    } else if (layer.handle && layer.handle.stack) {
      const mounts = Array.isArray(layer.mountpath)
        ? layer.mountpath
        : [typeof layer.mountpath === 'string' ? layer.mountpath : ''];
      for (const m of mounts) {
        const mount = m && m !== '/' ? m : '';
        walk(layer.handle.stack, `${basePath}${mount}`.replace(/\/+/g, '/'));
      }
    }
  }
}

walk(app.router.stack);

const specRoutes = new Set();
for (const [pathKey, operations] of Object.entries(swaggerSpec.paths)) {
  for (const method of Object.keys(operations)) {
    if (['get', 'post', 'put', 'delete', 'patch', 'options', 'head'].includes(method.toLowerCase())) {
      specRoutes.add(`${method.toUpperCase()} ${pathKey}`);
    }
  }
}

const missing = [];
for (const route of mountedRoutes) {
  if (!specRoutes.has(route)) {
    missing.push(route);
  }
}

const extra = [];
for (const route of specRoutes) {
  if (!mountedRoutes.has(route)) {
    extra.push(route);
  }
}

console.log(`Mounted routes count: ${mountedRoutes.size}`);
console.log(`Documented routes count: ${specRoutes.size}`);
console.log(`Missing routes: ${missing.length}`);
if (missing.length > 0) {
  missing.forEach((r) => console.log(`  - ${r}`));
}
console.log(`Extra routes: ${extra.length}`);
if (extra.length > 0) {
  extra.forEach((r) => console.log(`  + ${r}`));
}

if (mountedRoutes.size === 0 || missing.length > 0 || extra.length > 0) {
  process.exit(1);
}

process.exit(0);
