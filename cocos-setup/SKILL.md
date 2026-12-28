---
name: cocos-setup
description: 安装官方 npm 包 @cocos/cocos-cli，并从 cocos/skills 安装官方 skill。用户要安装 COCOS CLI、安装官方 Agent skill，或询问怎么装上 COCOS CLI 时使用。
compatibility: Node.js 22.17.0 或更高版本、npm，以及下载 CLI 和 skill 所需的网络。macOS 或 Windows。
license: MIT
metadata:
  cocos-cli: "0.2.0-beta.5"
  verified: "2026-12-28"
---

# 安装 COCOS CLI 和官方 skill

这份 skill 只做两件事：用 npm 安装 `@cocos/cocos-cli`，再从 skill 库 `cocos/skills` 安装官方 skill。

## 1. 安装 CLI

```bash
node -v
npm init -y
npm install @cocos/cocos-cli
npx cocos --version
```

`node -v` 需要打印 `v22.17.0` 或更高，例如 `v22.17.0`、`v24.21.0`。版本更低，或终端提示找不到 `node` 时，先安装 Node.js 22.17.0 或更高版本，重新打开终端，再运行 `node -v`。确认版本后再安装 `@cocos/cocos-cli`。公共 npm 上不带作用域的名字 `cocos-cli` 是另一个包。

## 2. 安装官方 skill

官方 skill 在 `cocos/skills`。

```bash
npx skills add cocos/skills --skill cocos-cli
```

也可以用：

```bash
gh skill install cocos/skills cocos-cli
```

安装完成后，按已安装的 `cocos-cli` skill 继续。
