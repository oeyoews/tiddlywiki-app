import { defineConfig, Plugin } from 'vite';
import path from 'path';
import fs from 'fs';
import pkg from './package.json';
import electron from 'vite-plugin-electron';

/** vite-plugin-electron 默认 publicDir:false，需手动把 public 拷进 dist */
function copyPublicAssets(): Plugin {
  return {
    name: 'copy-public-assets',
    closeBundle() {
      const from = path.resolve(__dirname, 'public');
      const to = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(from)) return;
      fs.cpSync(from, to, { recursive: true });
    },
  };
}

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  return {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    plugins: [
      electron([
        {
          entry: {
            'main/index': 'src/main/index.ts',
            'preload/index': 'src/preload/index.ts',
            'renderer/index': 'src/renderer/index.ts',
          },
          vite: {
            resolve: {
              alias: {
                '@': path.resolve(__dirname, 'src'),
              },
            },
            plugins: isBuild ? [copyPublicAssets()] : [],
            build: {
              emptyOutDir: !isBuild,
              minify: isBuild,
              outDir: 'dist',
              rolldownOptions: {
                output: {
                  entryFileNames: '[name].js',
                  chunkFileNames: 'chunks/[name]-[hash].js',
                },
                external: [
                  'electron',
                  ...Object.keys(
                    'dependencies' in pkg ? pkg.dependencies : {}
                  ),
                ],
              },
            },
          },
        },
      ]),
    ],
  };
});
