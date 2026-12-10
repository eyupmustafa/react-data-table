import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(__dirname, '..');
const frontendModules = resolve(pkgRoot, '..', '..', 'frontend', 'node_modules');
const localModules = resolve(pkgRoot, 'node_modules');
const isWin = process.platform === 'win32';
const typecheckOnly = process.argv.includes('--typecheck-only');

function resolvePackageEntry(pkgSubpath) {
    const localPath = resolve(localModules, pkgSubpath);
    if (existsSync(localPath)) return localPath;
    const fallbackPath = resolve(frontendModules, pkgSubpath);
    if (existsSync(fallbackPath)) return fallbackPath;
    throw new Error(`Could not locate ${pkgSubpath} in node_modules.`);
}

const nodePathParts = [];
if (existsSync(localModules)) nodePathParts.push(localModules);
if (existsSync(frontendModules)) nodePathParts.push(frontendModules);

const env = {
    ...process.env,
    NODE_PATH: [process.env.NODE_PATH, ...nodePathParts].filter(Boolean).join(isWin ? ';' : ':'),
};

function runNode(scriptPath, args) {
    const res = spawnSync(process.execPath, [scriptPath, ...args], {
        cwd: pkgRoot,
        stdio: 'inherit',
        env,
    });
    if (res.status !== 0) {
        process.exit(res.status ?? 1);
    }
}

const distDir = resolve(pkgRoot, 'dist');
if (!typecheckOnly) {
    if (existsSync(distDir)) {
        rmSync(distDir, { recursive: true, force: true });
    }
    mkdirSync(distDir, { recursive: true });
}

const tscEntry = resolvePackageEntry('typescript/bin/tsc');
const useMonorepoTsconfig = !existsSync(resolve(localModules, 'react')) && existsSync(frontendModules);
const tempTsconfigPath = resolve(pkgRoot, 'tsconfig.monorepo.tmp.json');

try {
    let tsconfigFile = 'tsconfig.json';
    if (useMonorepoTsconfig) {
        const monorepoConfig = {
            extends: './tsconfig.json',
            compilerOptions: {
                baseUrl: '.',
                typeRoots: ['../../frontend/node_modules/@types'],
                paths: {
                    react: ['../../frontend/node_modules/@types/react/index.d.ts'],
                    'react/jsx-runtime': ['../../frontend/node_modules/@types/react/jsx-runtime.d.ts'],
                    'react-dom': ['../../frontend/node_modules/@types/react-dom/index.d.ts'],
                    'lucide-react': ['../../frontend/node_modules/lucide-react/dist/lucide-react.d.ts'],
                    '@dnd-kit/core': ['../../frontend/node_modules/@dnd-kit/core/dist/index.d.ts'],
                    '@dnd-kit/sortable': ['../../frontend/node_modules/@dnd-kit/sortable/dist/index.d.ts'],
                    '@dnd-kit/utilities': ['../../frontend/node_modules/@dnd-kit/utilities/dist/index.d.ts'],
                },
            },
        };
        writeFileSync(tempTsconfigPath, JSON.stringify(monorepoConfig, null, 2), 'utf8');
        tsconfigFile = 'tsconfig.monorepo.tmp.json';
    }

    console.log('Running TypeScript typecheck & declarations...');
    runNode(tscEntry, typecheckOnly ? ['--noEmit', '-p', tsconfigFile] : ['-p', tsconfigFile]);
} finally {
    if (existsSync(tempTsconfigPath)) {
        rmSync(tempTsconfigPath, { force: true });
    }
}

if (!typecheckOnly) {
    // Strip side-effect CSS import from generated index.d.ts so consumers import @karan/data-table/style.css explicitly
    const indexDtsPath = resolve(distDir, 'index.d.ts');
    if (existsSync(indexDtsPath)) {
        const dts = readFileSync(indexDtsPath, 'utf8').replace(/^import\s+['"]\.\/styles\.css['"];\r?\n?/m, '');
        writeFileSync(indexDtsPath, dts, 'utf8');
    }

    const viteEntry = resolvePackageEntry('vite/bin/vite.js');
    console.log('Building ESM, CJS, and CSS bundle with Vite...');
    runNode(viteEntry, ['build']);
    console.log('Build completed: dist/index.js, dist/index.cjs, dist/index.d.ts, dist/style.css');
}
