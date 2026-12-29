#!/usr/bin/env node
// 不打开编辑器，把 TypeScript 组件挂到场景文件的某个节点上。
//
//   node <skill>/scripts/attach-script.mjs <project> <script> [--scene <file>] [--node <name>]
//
// <script> 和 --scene 都是工程内路径（默认场景：assets/scene.scene，默认节点：Canvas）。
// 脚本还没有 .meta 时，会写入带固定 uuid 的 .meta；场景用该 uuid 的压缩形式保存组件。
import { randomUUID, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const TS_META_VERSION = '4.0.25';

function usage(message) {
    if (message) console.error(message);
    console.error('usage: attach-script.mjs <project> <assets/.../Script.ts> [--scene assets/scene.scene] [--node Canvas]');
    process.exit(2);
}

function parseArgs(argv) {
    const positional = [];
    const options = { scene: 'assets/scene.scene', node: 'Canvas' };
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--scene' || arg === '--node') {
            if (i + 1 >= argv.length) usage(`${arg} needs a value`);
            options[arg.slice(2)] = argv[++i];
        } else if (arg === '-h' || arg === '--help') {
            usage();
        } else {
            positional.push(arg);
        }
    }
    if (positional.length !== 2) usage();
    return { project: positional[0], script: positional[1], ...options };
}

function isInside(parent, child) {
    const relative = path.relative(path.resolve(parent), path.resolve(child));
    return relative !== '' && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

// 与编辑器的 compressUuid(uuid, false) 相同：保留前 5 位十六进制，其余 27 位压成 18 个 base64 字符。
function compressUuid(uuid) {
    const hex = uuid.replace(/-/g, '');
    if (!/^[0-9a-fA-F]{32}$/.test(hex)) throw new Error(`not a uuid: ${uuid}`);
    let out = hex.slice(0, 5);
    for (let i = 5; i < 32; i += 3) {
        const a = parseInt(hex[i], 16);
        const b = parseInt(hex[i + 1], 16);
        const c = parseInt(hex[i + 2], 16);
        out += BASE64[(a << 2) | (b >> 2)] + BASE64[((b & 3) << 4) | c];
    }
    return out;
}

function scriptUuid(scriptFile) {
    const metaFile = `${scriptFile}.meta`;
    if (fs.existsSync(metaFile)) {
        const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
        if (!meta.uuid) throw new Error(`${metaFile} has no uuid`);
        return { uuid: meta.uuid, created: false };
    }
    const uuid = randomUUID();
    const meta = {
        ver: TS_META_VERSION,
        importer: 'typescript',
        imported: true,
        uuid,
        files: ['.json'],
        subMetas: {},
        userData: {},
    };
    fs.writeFileSync(metaFile, `${JSON.stringify(meta, null, 2)}\n`);
    return { uuid, created: true };
}

function componentId() {
    return randomBytes(16).toString('base64').replace(/[^A-Za-z0-9+/]/g, '').slice(0, 22);
}

function main() {
    const args = parseArgs(process.argv.slice(2));
    const project = path.resolve(args.project);
    const scriptFile = path.resolve(project, args.script);
    const sceneFile = path.resolve(project, args.scene);

    if (!fs.existsSync(path.join(project, 'package.json'))) usage(`not a project directory: ${args.project}`);
    if (!isInside(path.join(project, 'assets'), scriptFile)) usage('the script must be inside the assets folder of the project');
    if (!/\.ts$/.test(scriptFile) || !fs.existsSync(scriptFile)) usage(`script not found: ${args.script}`);
    if (!isInside(project, sceneFile)) usage('the scene must be inside the project directory');
    if (!fs.existsSync(sceneFile)) usage(`scene not found: ${args.scene}`);

    const source = fs.readFileSync(scriptFile, 'utf8');
    if (!/@ccclass\(/.test(source) || !/extends\s+Component\b/.test(source)) {
        usage(`${args.script} must export a class decorated with @ccclass('Name') that extends Component`);
    }

    const { uuid, created } = scriptUuid(scriptFile);
    const type = compressUuid(uuid);

    const scene = JSON.parse(fs.readFileSync(sceneFile, 'utf8'));
    if (!Array.isArray(scene)) throw new Error(`${args.scene} is not a serialized scene`);
    const nodeIndex = scene.findIndex((o) => o && o.__type__ === 'cc.Node' && o._name === args.node);
    if (nodeIndex < 0) {
        const names = scene.filter((o) => o && o.__type__ === 'cc.Node').map((o) => o._name);
        usage(`no node named "${args.node}" in ${args.scene}; nodes: ${names.join(', ')}`);
    }
    const node = scene[nodeIndex];
    node._components = node._components || [];

    const attached = node._components.some((ref) => scene[ref.__id__] && scene[ref.__id__].__type__ === type);
    if (!attached) {
        scene.push({
            __type__: type,
            _name: '',
            _objFlags: 0,
            node: { __id__: nodeIndex },
            _enabled: true,
            __prefab: null,
            _id: componentId(),
        });
        node._components.push({ __id__: scene.length - 1 });
        fs.writeFileSync(sceneFile, `${JSON.stringify(scene, null, 2)}\n`);
    }

    console.log(JSON.stringify({
        script: args.script,
        uuid,
        metaCreated: created,
        scene: args.scene,
        node: args.node,
        attached: attached ? 'already' : 'added',
    }));
}

main();
