#!/usr/bin/env node
// 用 CLI 自带的 TypeScript，检查 assets/ 下的 TypeScript。
//
//   node <skill>/scripts/typecheck.mjs <project>
//
// `cocos build` 不会因为游戏脚本的类型错误而停下（类型会被剥掉），
// 所以每次构建前都要跑这一步。退出码 1 表示发现错误；
// 错误会打印成 `assets/...ts(line,col): error TSxxxx: ...`。
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { doctor, ensureRootTsconfig, findCocos } from './lib.mjs';

const dir = process.argv[2];
if (!dir || dir === '-h' || dir === '--help') {
    console.error('usage: typecheck.mjs <project>');
    process.exit(2);
}
const project = path.resolve(dir);
if (!fs.existsSync(path.join(project, 'package.json'))) {
    console.error(`not a project directory: ${dir}`);
    process.exit(2);
}
ensureRootTsconfig(project);

const report = doctor(findCocos(process.cwd(), project), project);
const tsc = path.join(report.cli.path, 'node_modules', 'typescript', 'bin', 'tsc');
if (!fs.existsSync(tsc)) {
    console.error('the installed CLI has no TypeScript; cannot type-check');
    process.exit(2);
}

// 第一次构建才会写出 temp/tsconfig.cocos.json；在那之前直接指向引擎声明文件。
let config = 'tsconfig.json';
if (!fs.existsSync(path.join(project, 'temp', 'tsconfig.cocos.json'))) {
    const declarations = path.join(report.engine.path, 'bin', '.declarations', 'cc.d.ts');
    const fallbackDir = path.join(project, 'temp', 'typecheck');
    fs.mkdirSync(fallbackDir, { recursive: true });
    fs.writeFileSync(path.join(fallbackDir, 'tsconfig.json'), JSON.stringify({
        compilerOptions: {
            target: 'ES2015',
            module: 'ES2015',
            moduleResolution: 'node',
            experimentalDecorators: true,
            isolatedModules: true,
            strict: false,
            noEmit: true,
            types: [],
        },
        files: [declarations],
        include: ['../../assets/**/*.ts'],
    }, null, 2));
    config = path.join('temp', 'typecheck', 'tsconfig.json');
}

const result = spawnSync(process.execPath, [tsc, '--noEmit', '--skipLibCheck', '-p', config], {
    cwd: project,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
});
const output = `${result.stdout || ''}${result.stderr || ''}`;

// 只保留从工程自己的 assets/ 开始的诊断（以及它们的续行）。
const kept = [];
let keep = false;
for (const line of output.split(/\r?\n/)) {
    if (/^\S.*\(\d+,\d+\): error TS\d+/.test(line) || /^error TS\d+/.test(line)) {
        keep = /^assets[\\/]/.test(line);
    }
    if (keep && line.trim()) kept.push(line);
}

if (kept.length) {
    console.log(kept.join('\n'));
    console.log(`\n${kept.filter((l) => /error TS\d+/.test(l)).length} TypeScript error(s) in assets/`);
    process.exit(1);
}
console.log('OK: no TypeScript errors in assets/');
