import { defineConfig } from 'vite';
import path from 'path';
import pkg from './package.json';
import electron from 'vite-plugin-electron';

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
