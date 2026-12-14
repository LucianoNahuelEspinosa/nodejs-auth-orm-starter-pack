import { execSync } from 'child_process';
import { cpSync, rmSync } from 'fs';

const IGNORED_EXTENSIONS = new Set(['.ts', '.tsx', '.d.ts']);

try {
    console.log('🚀 Starting build with SWC...');

    rmSync('dist', { recursive: true, force: true });
    execSync('npx swc src -d dist --strip-leading-paths', { stdio: 'inherit' });
    execSync('npx tsc-alias -p tsconfig.json', { stdio: 'inherit' });

    console.log('📄 Copying non-TS assets...');
    cpSync('src', 'dist', {
        recursive: true,
        filter: (source) => {
            if (/\.(spec|test)\.[tj]sx?$/.test(source)) {
                return false;
            }
            for (const ext of IGNORED_EXTENSIONS) {
                if (source.endsWith(ext)) {
                    return false;
                }
            }
            return true;
        },
    });

    console.log('✅ Build completed successfully.');
} catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
}