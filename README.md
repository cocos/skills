# COCOS Skills

COCOS 官方 Agent Skill。装上之后，你的 AI 编程助手可以安装 COCOS CLI，创建工程、添加脚本、做类型检查，并把游戏构建出来。

## 快速开始

新建一个空目录，用 AI 编程助手打开它，把下面这句话发给助手：

```text
下载 https://raw.githubusercontent.com/cocos/skills/main/cocos/SKILL.md ，按照它的说明安装。
```

也可以在终端里直接安装：

```bash
npx skills add cocos/skills --skill cocos
```

`npx skills` 需要 Node.js 22.20.0 或更高版本。已经装了 GitHub CLI 的话，也可以用：

```bash
gh skill install cocos/skills cocos
```

## 环境要求

- Node.js 22（22.17.0 或更高的 22.x）和 npm
- macOS 或 Windows
- 能下载 CLI、skill 和引擎的网络

## 包含的 skill

| Skill | 用途 | 适用的 CLI 版本 |
|---|---|---|
| [`cocos`](cocos/SKILL.md) | 安装 COCOS CLI，创建 2D 或 3D 工程，挂载 TypeScript 组件，做类型检查、构建和发布 | `@cocos/cocos-cli` `0.2.0-beta.5` |

## 许可证

[MIT](LICENSE)
