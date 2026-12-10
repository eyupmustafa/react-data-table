import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const localModules = resolve(__dirname, 'node_modules');
const fallbackModules = resolve(__dirname, '..', '..', 'frontend', 'node_modules');

function loadPlugin(pkgName) {
    const reqBase = existsSync(resolve(localModules, pkgName))
        ? resolve(localModules, 'package.json')
        : resolve(fallbackModules, 'package.json');
    const req = createRequire(reqBase);
    const mod = req(pkgName);
    return mod.default || mod;
}

const react = loadPlugin('@vitejs/plugin-react');
const tailwindcss = loadPlugin('@tailwindcss/vite');

export default {
    plugins: [react(), tailwindcss()],
    resolve: existsSync(localModules)
        ? undefined
        : {
              alias: {
                  '@dnd-kit/core': resolve(fallbackModules, '@dnd-kit/core'),
                  '@dnd-kit/sortable': resolve(fallbackModules, '@dnd-kit/sortable'),
                  '@dnd-kit/utilities': resolve(fallbackModules, '@dnd-kit/utilities'),
                  'lucide-react': resolve(fallbackModules, 'lucide-react'),
                  tailwindcss: resolve(fallbackModules, 'tailwindcss'),
              },
          },
    build: {
        lib: {
            entry: resolve(__dirname, 'src/index.ts'),
            name: 'KaranDataTable',
            formats: ['es', 'cjs'],
            fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
            cssFileName: 'style',
        },
        rollupOptions: {
            external: [
                'react',
                'react-dom',
                'react/jsx-runtime',
                'lucide-react',
                '@dnd-kit/core',
                '@dnd-kit/sortable',
                '@dnd-kit/utilities',
            ],
            output: {
                globals: {
                    react: 'React',
                    'react-dom': 'ReactDOM',
                },
            },
        },
        sourcemap: true,
        emptyOutDir: false,
    },
};
