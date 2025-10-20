/**
 * TypeScript loader for Node.js
 * Allows requiring .ts files
 */

const { addHook } = require('pirates');
const { transformSync } = require('@swc/core');

// Check if @swc/core is available
try {
  require.resolve('@swc/core');
} catch (e) {
  // If SWC is not available, try esbuild
  try {
    const esbuild = require('esbuild');
    addHook(
      (code, filename) => {
        const result = esbuild.transformSync(code, {
          loader: 'ts',
          target: 'node14',
          format: 'cjs',
        });
        return result.code;
      },
      { exts: ['.ts'] }
    );
  } catch (e2) {
    console.warn('No TypeScript transpiler found. Install @swc/core or esbuild.');
  }
}
