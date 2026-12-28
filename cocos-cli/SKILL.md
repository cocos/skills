---
name: cocos-cli
description: 用官方 npm 包 @cocos/cocos-cli，从空目录创建、写脚本、做类型检查并构建 COCOS 游戏。用户要做 COCOS 游戏或工程、添加 TypeScript 组件、构建项目，或询问公开 cocos 命令能做什么时使用。
compatibility: Node.js 22.17.0 或更高版本、npm，以及下载 CLI 和引擎所需的网络。macOS 或 Windows。
license: MIT
metadata:
  cocos-cli: "0.2.0-beta.5"
  verified: "2026-12-28"
---

# COCOS CLI

以 `scripts/` 或 `references/` 开头的路径，都在这份 skill 自己的目录里。运行这些脚本时用 `node <这份 skill 的目录>/scripts/<name>.mjs ...`。像 `game/assets/...` 这样的路径在当前工作目录里。这些脚本只需要 Node.js。

检查改动时，先做类型检查，再构建。网页构建用 HTTP 打开结果。命令要求登录时，执行 `cocos auth`。

## 1. 安装 CLI

```bash
node -v
npm init -y
npm install @cocos/cocos-cli
npx cocos --version
```

`node -v` 需要打印 `v22.17.0` 或更高，例如 `v22.17.0`、`v24.21.0`。版本更低，或终端提示找不到 `node` 时，先安装 Node.js 22.17.0 或更高版本，重新打开终端，再运行 `node -v`。确认版本后再安装 `@cocos/cocos-cli`。公共 npm 上不带作用域的名字 `cocos-cli` 是另一个包。

npm 包只是命令入口。第一条需要某个组件或引擎分卷的命令会去下载。之后的命令复用这次下载。在已经安装该包的目录里，用 `npx cocos ...` 运行命令。`create` 和 `build` 要加上 `--no-interactive`。

## 2. 建一个能构建的工程

用脚本。按游戏类型选 `--type 2d` 或 `--type 3d`。`cocos create` 之后继续跑完下面这一步。

2D 游戏：

```bash
node scripts/new-project.mjs game --type 2d
```

3D 游戏：

```bash
node scripts/new-project.mjs game --type 3d
```

`cocos create` 会写出 `package.json` 和 `settings/`。脚本会执行 `create`，把该类型的引擎默认场景复制到 `game/assets/scene.scene`，并写出 `game/tsconfig.json`。`create` 打印的 “Next steps: cocos create --project .” 之后，还要有场景才能构建。缺场景时，构建会报 `startScene("") validation failed`。

2D 场景里有 `Canvas` 和 `Camera`。挂在 `Canvas` 下的组件，由它的相机画出来。做 2D 游戏时，接着看 `cocos-2d-game` skill。

3D 场景里有 `Main Light` 和 `Main Camera`。挂脚本时指定场景里已有的节点，例如 `--node "Main Camera"`。

## 3. 添加游戏代码

把 TypeScript 放在 `game/assets/` 下，每个文件一个 `@ccclass` 组件：

```ts
import { _decorator, Component } from 'cc';
const { ccclass } = _decorator;

@ccclass('Game')
export class Game extends Component {}
```

脚本要挂到场景节点上才会运行：

```bash
node scripts/attach-script.mjs game assets/scripts/Game.ts
```

2D 工程的默认节点是 `Canvas`。3D 工程要加上 `--node "Main Camera"`，或场景里另一个已有节点名。第一次挂载会写出 `Game.ts.meta`。之后保留这个 `.meta` 文件，因为场景里存的是它的 uuid。用 `attach-script.mjs` 挂组件。做 2D 游戏时，一个在代码里创建子节点的根组件就够了，见 `cocos-2d-game` skill。

## 4. 先做类型检查，再构建

```bash
node scripts/typecheck.mjs game
npx cocos build -j game -p web-mobile --no-interactive
```

平台名按 `cocos build --help` 选择。浏览器里核对时，用 `web-mobile` 或 `web-desktop`。`android`、`ios`、`windows`、`mac` 等平台还需要该平台的 SDK。构建 `openpaas` 前先执行 `cocos auth`，构建完成后再按 `references/commands.md` 运行 `make`、`upload`、`publish`。

`assets/` 里有 TypeScript 错误时，`typecheck.mjs` 以退出码 1 结束。这种情况下构建仍会成功，游戏会在之后出错，所以要先修错误。

构建成功时以 `Build completed successfully` 结束，并写出 `game/build/<platform>/`。第一次构建会下载构建组件和引擎分卷，需要几分钟。构建过程中出现这些行是正常的：`Non-assets TypeScript errors`、`Cannot find type definition file for './temp/declarations/...'`、`Browserslist: caniuse-lite is old`。

在前台运行构建，直接读它的输出。在 Windows PowerShell 5.1 里，用 `2>&1` 重定向会把 stderr 行变成看起来像失败的 `NativeCommandError`。真正算数的是退出码和成功那一行。

网页构建用 HTTP 打开：

```bash
node scripts/serve-build.mjs start game/build/web-mobile
node scripts/serve-build.mjs stop game/build/web-mobile
```

`start` 会打印 `url`、`pid`、`port` 和 `title`。标题应是 `Cocos Creator | <project name>`。结束前停掉这个脚本启动的每一个服务器。`serve-build.mjs stop` 不带目录时，会停掉全部。

## 5. 这个包提供什么

使用上面没有覆盖的命令之前，先读 `references/commands.md`。

- `npx cocos --help` 列出 `auth`、`build`、`component`、`create`、`doctor`、`engine`、`make`、`publish`、`run`、`start-mcp-server` 和 `upload`。
- `cocos build --help` 列出可构建平台。网页平台只靠 Node.js。原生平台还需要该平台的 SDK。`openpaas` 还要先登录。
- `make`、`upload`、`publish` 用于定义了对应阶段的平台。`openpaas` 构建完成后按这个顺序继续。网页平台构建完成后，直接使用 `build/web-mobile/` 或 `build/web-desktop/`。
- `run` 用系统浏览器打开已有构建。
- `start-mcp-server` 为工程启动 MCP 服务器。
- `cocos auth` 打开浏览器登录。命令提示缺少会话时再用。

排查时用 `npx cocos doctor -j game`、`npx cocos component list` 和 `npx cocos engine list -j game`。`references/troubleshooting.md` 列出了这个包已经见过的失败。
