---
name: cocos-2d-game
description: 用 TypeScript 为 COCOS 引擎写完整的 2D 游戏，画面用代码绘制（Graphics、Label），支持键盘和触摸输入、固定步长游戏循环、HUD 和重新开始。用户要做 COCOS 的 2D 游戏时使用，可在 cocos-cli skill 之后或同时使用。
license: MIT
metadata:
  cocos-cli: "0.2.0-beta.5"
  verified: "2026-12-28"
---

# 只用代码做 COCOS 2D 游戏

用 `cocos-cli` skill 创建工程、挂脚本、做类型检查和构建。这份 skill 负责游戏代码。以 `assets/` 或 `references/` 开头的路径，都在这份 skill 自己的目录里。

## 做法

1. 用 `cocos-cli` 创建工程（`--type 2d`）。
2. 把这份 skill 里的 `assets/GameRoot.ts` 复制到 `<project>/assets/scripts/GameRoot.ts`。它是一份能跑的骨架：根组件在代码里创建子节点，用 `Graphics` 画格子棋盘，用 `Label` 显示 HUD，读取方向键、WASD 和滑动，并按固定时间步推进规则。
3. 用 `attach-script.mjs <project> assets/scripts/GameRoot.ts` 把这一个组件挂到 `Canvas`。
4. 把占位规则换成真正的游戏。大游戏拆成普通 TypeScript 模块，导出类或函数。只有根组件需要 `@ccclass` 和挂载。引用兄弟模块时用相对路径，后缀写成 `import { Maze } from './maze';`。
5. 每次有意义的改动之后，运行 `typecheck.mjs`，再运行 `npx cocos build -j <project> -p web-mobile --no-interactive`，并用 `serve-build.mjs` 打开构建结果。

用 `Graphics` 绘制时，场景里可以先不放图片资源。

## Graphics 的限制

两次 `clear()` 之间，一个 `Graphics` 组件大约只能容纳 65,000 个顶点。超过之后，这个引擎版本会每帧报错：`RangeError: Invalid typed array length`。曲线会变成很多点，画得越大点越多；一次 `stroke()` 每个点会用掉多个顶点。竖屏上几百面带圆角和描边的迷宫墙就够触发。

- 按模板那样，每一层用一个 `Graphics` 节点：墙、物品、角色、特效。每一层在根节点下有自己的子节点。
- 关卡期间不变的层，在 `reset()` 里画一次。在 `render()` 里重画会变的层。
- 形状很多时，优先用填充的 `rect`，少用圆角或描边形状；大圆改成小圆。
- 如果还是出现这个错误，把最大的一层再拆到更多 `Graphics` 节点上。

## 坐标

- `Canvas` 的 (0,0) 在中心，+x 向右，+y 向上。设计尺寸是 960x640，可见区域取决于屏幕。宽度始终能放下，所以 16:9 横屏看到的是 960x540，竖屏手机看到的是宽 960、高得多。在 `onLoad()` 里用 `const size = view.getVisibleSize();` 读取真实区域（`import { view } from 'cc'`）。放在 ±size.width/2 和 ±size.height/2 之外的东西会被裁掉。
- 游戏逻辑放在格子里，第 0 行在顶部，再换算：`x = (col - (COLS-1)/2) * CELL`，`y = ((ROWS-1)/2 - row) * CELL`。模板里有 `cellCenter()`。
- 按可见区域计算棋盘，给 HUD 留空：`CELL = Math.floor(Math.min((size.width - 40) / COLS, (size.height - 120) / ROWS))`。HUD 用同一组数字来放，例如放在 `y = size.height / 2 - 40`。能检查时，横屏和竖屏窗口都看一遍。
- `event.getUILocation()` 给出的触摸和鼠标位置，是屏幕 UI 空间，(0,0) 在左下角。滑动只关心差值。

## 游戏循环写法

- `onLoad()`：创建节点，注册输入。`start()`：调用 `reset()`。`onDestroy()`：对每一次 `input.on(...)` 调用对应的 `input.off(...)`。
- `update(dt)`：累加 `dt`，格子移动按固定间隔跑 `step()`，或按 `speed * dt` 连续移动。按实际帧间隔推进。
- 保留明确状态：`'ready' | 'playing' | 'won' | 'over'`。每种状态都在 HUD 里写出要按什么，并允许在 `won` 或 `over` 时按任意键或点按重新开始。
- 先缓存请求的方向，目标格可走时，在下一步再应用。
- 格子碰撞：每一步之后比较格子，也检查交换后的位置。
- 格子上的敌人：每一步在可走的相邻格里选，卡住时才回头，并优先选更靠近目标的格子。广度优先搜索给出最短路。加一点随机，避免敌人齐步走。
- 关卡用字符串数组描述（`'#'` 墙，`'.'` 物品，`' '` 空，字母表示出生点），在 `reset()` 里解析。检查每一行长度相同。

## 宣布游戏完成前的检查

- 类型检查通过。
- 构建成功。
- 在用 HTTP 打开的网页构建里，游戏一开始就能画出来，响应方向键、WASD 以及滑动或点按，能计分，能赢能输，能重新开始，横屏和竖屏窗口都要看。
- 短玩一会儿，浏览器控制台保持干净。
- 代码能在引擎的 TypeScript 设置下编译（`strict` 关闭，装饰器打开）。游戏代码使用 `cc` API。调试时可以用 `console.log`。

`references/api.md` 列出了这类游戏最常用的 `cc` API，名字按这个引擎版本来写。
