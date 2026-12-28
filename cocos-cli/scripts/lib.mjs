// 本 skill 各脚本共用的辅助函数。除 Node.js 外没有其他依赖。
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// npm 安装的 cocos 命令：先从给定目录向上找最近的 node_modules/.bin/cocos，
// 再退回 PATH 上的 `cocos`。
export function findCocos(...startDirs) {
    const bin = process.platform === 'win32' ? 'cocos.cmd' : 'cocos';
    for (const start of startDirs) {
        let dir = path.resolve(start);
        for (;;) {
            const candidate = path.join(dir, 'node_modules', '.bin', bin);
            if (fs.existsSync(candidate)) return candidate;
            const parent = path.dirname(dir);
            if (parent === dir) break;
            dir = parent;
        }
    }
    return bin;
}

export function runCocos(cocos, args, { capture = false } = {}) {
    const options = {
        stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
    };
    // Windows 上的 .cmd 垫片只能经 shell 运行，所以这里自己给每个参数加引号。
    const result = process.platform === 'win32'
        ? spawnSync([cocos, ...args].map((a) => `"${a}"`).join(' '), { ...options, shell: true })
        : spawnSync(cocos, args, options);
    if (result.error) {
        throw new Error(`could not run cocos (${result.error.message}). Install @cocos/cocos-cli first.`);
    }
    return result;
}

export function doctor(cocos, project) {
    const result = runCocos(cocos, ['doctor', '-j', project, '--json'], { capture: true });
    const text = (result.stdout || '').trim();
    const start = text.indexOf('{');
    if (start < 0) {
        throw new Error(`cocos doctor printed no report:\n${result.stdout}${result.stderr}`);
    }
    return JSON.parse(text.slice(start));
}

export const ROOT_TSCONFIG = `{
  "extends": "./temp/tsconfig.cocos.json",
  "compilerOptions": {
    "strict": false
  }
}
`;

export function ensureRootTsconfig(project) {
    const file = path.join(project, 'tsconfig.json');
    if (fs.existsSync(file)) return false;
    fs.writeFileSync(file, ROOT_TSCONFIG);
    return true;
}
