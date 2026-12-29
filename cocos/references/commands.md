# 公开 cocos 命令各自做什么

在已经安装 `@cocos/cocos-cli` 的目录里，用 `npx cocos <command>` 运行。全局选项：`--no-interactive`、`--debug`、`--config <path>`、`--engine-path <path>`。一条命令第一次运行时，会下载它需要的组件和引擎分卷。

本页对应 `@cocos/cocos-cli` 0.2.0-beta.5 的 `cocos --help`。

| 命令 | 做什么 | 选项 | 说明 |
|---|---|---|---|
| `create` | 写出工程骨架：`package.json` 和 `settings/`。 | `-j, --project <dir>`（必填），`-t, --type 2d\|3d`（默认 3d） | 接着运行 `scripts/new-project.mjs --type 2d` 或 `--type 3d`，补上该类型的默认场景和 `tsconfig.json`。 |
| `build` | 把工程构建到某一个平台，输出到 `<project>/build/<platform>/`。 | `-j, --project <dir>`（必填），`-p, --platform <name>`，`-c, --build-config <file>` | 脚本里的 TypeScript 错误不会让构建失败。第一次构建会编译引擎，需要几分钟。 |
| `run` | 用系统浏览器打开已有构建。 | `-p, --platform`，`-d, --dest <build dir>` | |
| `make` | 把完成的构建打成该平台的包格式。 | `-p, --platform`，`-d, --dest <build dir>` | 只适用于定义了 make 阶段的平台。 |
| `upload` | 上传完成的包。 | `-p, --platform`，`-d, --dest <build dir>` | 用于定义了 upload 阶段的平台。网页平台构建完成后，直接使用构建目录。 |
| `publish` | upload 之后的发布阶段。 | `-p, --platform`，`-d, --dest <build dir>` | 只适用于定义了这个阶段的平台。 |
| `auth` | 通过浏览器登录，并把会话存到用户主目录。 | `--timeout <seconds>` | 打开浏览器并等待。 |
| `doctor` | 显示 CLI 和引擎版本、路径和已安装分卷，不加载引擎。 | `-j, --project <dir>`，`--json` | `--json` 会打印 `engine.path` 和 `cli.path`。 |
| `component list` / `component install` | 显示或下载 CLI 组件。 | `list` 可用 `--json`；`install` 可用 `-p, --platform` 和 `--all` | 可选。命令会下载自己需要的部分。 |
| `engine list` / `engine install` | 显示或下载引擎分卷。 | `-j, --project <dir>`，`-p, --platform`，`--all`；`list` 可用 `--json` | 可选。 |
| `start-mcp-server` | 为工程启动 MCP 服务器。 | `-j, --project <dir>`（必填），`-p, --port <n>`（默认 9527） | 地址是 `http://localhost:<port>/mcp`。 |

## `build` 的平台

| 平台 | 构建需要什么 |
|---|---|
| `web-mobile` | Node.js。手机样式页面。浏览器游戏的默认选择。 |
| `web-desktop` | Node.js。带固定尺寸边框的桌面页面。 |
| `openpaas` | Node.js。先执行 `cocos auth` 登录。构建完成后依次运行 `make`、`upload`、`publish`。 |
| `android`、`ios`、`windows`、`mac`，以及 `cocos build --help` 打印的其他名字 | 除了 CLI，还需要该平台的 SDK。 |

`openpaas` 的后续命令：

```bash
npx cocos build -j game -p openpaas --no-interactive
npx cocos make -p openpaas -d game/build/openpaas
npx cocos upload -p openpaas -d game/build/openpaas
npx cocos publish -p openpaas -d game/build/openpaas
```

`make` 会打出 `.sp` 包。命令提示缺少会话或会话过期时，再执行一次 `cocos auth`。

## 运行 `scripts/new-project.mjs` 之后的工程结构

```text
game/
├── assets/                 scene.scene、scripts/*.ts，以及每个脚本旁边的 .meta
├── settings/v2/packages/   工程和引擎设置
├── library/, temp/         生成的缓存
├── build/<platform>/       构建产物
├── package.json
└── tsconfig.json           第一次构建之后继承 temp/tsconfig.cocos.json
```
