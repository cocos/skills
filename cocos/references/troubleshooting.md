# 排查

## `node -v` 不是 22.17.0 或更高的 22.x，或找不到 `node`

安装最新的 Node.js 22，重新打开终端，再运行 `node -v`。版本符合后再执行 `npm install @cocos/cocos-cli`。

## 构建报 `was compiled against a different Node.js version`

报错里还会有 `webgl.node` 和 `NODE_MODULE_VERSION 127`。CLI 带的原生模块按 Node.js 22 编译，用 Node.js 24 等其他大版本构建就会这样。换成 Node.js 22 后重新构建，不用重装 CLI。

## `cocos create` 已经结束，构建却失败，报 `startScene("")`

`create` 不写场景。对那个目录运行 `scripts/new-project.mjs`，它会补上引擎默认场景。`npx cocos doctor -j <project> --json` 会把引擎目录打印成 `engine.path`。场景模板在 `<engine>/editor/assets/default_file_content/scene/` 下。只复制 `.scene` 文件。

## 命令报 unknown command

先看 `npx cocos --help` 里的命令名单。构建用 `npx cocos build -j <project> -p <platform> --no-interactive`。网页构建再用 `scripts/serve-build.mjs` 打开。命令要求会话时，用 `npx cocos auth` 登录。

## 构建之后游戏是空白或坏了

- 运行 `scripts/typecheck.mjs <project>`。构建不会因为脚本类型错误而停下。
- 确认组件已经挂上。已经挂上时，`scripts/attach-script.mjs` 会打印 `"attached":"already"`。
- 用 HTTP 提供构建目录，再在浏览器里打开。
- `start()` 或 `update()` 里的运行时异常会停掉那个组件。看浏览器控制台。

## `cocos build` 期间预期会出现的警告

- `Non-assets TypeScript errors detected`，并伴随 `Cannot find type definition file for './temp/declarations/cc'`：脚本错误用 `scripts/typecheck.mjs` 查。
- `Browserslist: caniuse-lite is old`：构建仍可能成功。

## 构建 `openpaas` 时提示需要登录

先执行 `npx cocos auth`，完成浏览器登录后再构建。会话过期时同样再登录一次。

## 网页平台执行 `upload`

网页平台构建完成后，直接使用 `build/web-mobile/` 或 `build/web-desktop/`。

## `npx cocos` 要求安装一个包

在当前目录安装 `@cocos/cocos-cli`，或从已经安装它的目录运行命令。

## 脚本和 `.meta` 文件

场景通过脚本 `.meta` 里的 uuid 引用脚本。如果 `.meta` 被删了，再运行一次 `scripts/attach-script.mjs`。
