# 只用代码做 2D 游戏时用到的 cc API

全部来自 `'cc'`：`import { _decorator, Component, Node, Graphics, Label, Color, Vec2, Vec3, UITransform, input, Input, EventKeyboard, EventTouch, KeyCode, math, sys, tween } from 'cc';`

引擎自己的类型文件是引擎目录里的 `bin/.declarations/cc.d.ts`（`npx cocos doctor -j <project> --json` → `engine.path`）。不确定名字时去那里搜。

## Component

```ts
const { ccclass, property } = _decorator;

@ccclass('GameRoot')
export class GameRoot extends Component {
    onLoad() {}          // 只一次，在 start 之前；在这里创建节点并注册输入
    start() {}           // 只一次，在第一次 update 之前
    update(dt: number) {} // 每帧；dt 的单位是秒
    onDestroy() {}       // 在这里取消输入注册
}
```

`this.node` 是组件所在的节点（根组件在 Canvas 上）。`this.scheduleOnce(cb, seconds)` 和 `this.schedule(cb, interval)` 运行延迟或重复回调；`this.unscheduleAllCallbacks()` 取消它们。

## 节点

```ts
const node = new Node('Board');
node.layer = this.node.layer;          // 和 Canvas 同一渲染层
node.addComponent(UITransform);
node.setPosition(x, y, 0);
this.node.addChild(node);
node.active = false;                   // 隐藏（并暂停它的组件）
node.destroy();                        // 移除；或 parent.removeAllChildren()
node.setScale(2, 2, 1); node.angle = 45;   // 角度，逆时针
```

## Graphics（矢量绘制）

```ts
const g = node.addComponent(Graphics);
g.clear();                                   // 开始新一帧绘制
g.fillColor = new Color(255, 220, 0, 255);   // r、g、b、a，范围 0..255
g.strokeColor = Color.WHITE; g.lineWidth = 4;
g.rect(x, y, w, h);                          // x、y 是左下角
g.roundRect(x, y, w, h, radius);
g.circle(cx, cy, r);
g.ellipse(cx, cy, rx, ry);
g.moveTo(x, y); g.lineTo(x2, y2); g.close();
g.arc(cx, cy, r, startRadians, endRadians, counterclockwise);
g.fill();      // 填充自上次 fill/stroke 以来加入的全部路径
g.stroke();
g.fillRect(x, y, w, h);                      // 一次完成 rect + fill
```

先设颜色，加入该颜色的形状，再 `fill()`；换颜色后重复。扇形：`g.moveTo(cx, cy); g.arc(cx, cy, r, a0, a1, true); g.close(); g.fill();`。角度是弧度，从 +x 起逆时针；`math.toRadian(deg)` 做换算。

## Label（文字）

```ts
const label = node.addComponent(Label);
label.string = 'Score 0';
label.fontSize = 28; label.lineHeight = 32;
label.color = new Color(255, 255, 255, 255);
label.horizontalAlign = Label.HorizontalAlign.CENTER;
label.isBold = true;
```

## 输入

```ts
input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);   // 还有 KEY_UP、KEY_PRESSING
input.on(Input.EventType.TOUCH_START, this.onTouchStart, this); // 还有 TOUCH_MOVE、TOUCH_END；鼠标点击会作为触摸到达
input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);

onKeyDown(e: EventKeyboard) {
    if (e.keyCode === KeyCode.ARROW_LEFT || e.keyCode === KeyCode.KEY_A) { /* ... */ }
    // KeyCode.ARROW_UP / ARROW_DOWN / ARROW_RIGHT, KEY_W / KEY_S / KEY_D, SPACE, ENTER, ESCAPE, KEY_P
}
onTouchStart(e: EventTouch) { const p = e.getUILocation(); /* p.x, p.y；+y 向上 */ }
```

在浏览器页面里，画布获得焦点之后键盘事件才会进到游戏（先点或点按一次）。在 HUD 里写明这一点（“先点击，再用方向键”）。

## 向量、数值、屏幕和动画

这些是写移动、随机、布局和简单动画时用的 `cc` 接口。

```ts
const v = new Vec2(1, 0); v.add(other); v.set(x, y); v.equals(other); Vec2.distance(a, b);
math.clamp(x, lo, hi); math.randomRangeInt(lo, hiExclusive); math.lerp(a, b, t);
sys.isMobile;      // 手机上为 true；显示触摸提示
view.getVisibleSize();   // Canvas 可见部分的 Size {width, height}（import { view } from 'cc'）
tween(node).to(0.2, { scale: new Vec3(1.2, 1.2, 1) }).to(0.2, { scale: new Vec3(1, 1, 1) }).start();
```

- `Vec2`、`Vec3`：位置和方向。
- `math.clamp`：把数值限制在最小值和最大值之间。
- `math.randomRangeInt`：取一个随机整数，上限不包含在内。
- `math.lerp`：在两个数之间按比例取值。
- `sys.isMobile`：判断当前是不是手机，用来决定是否显示触摸提示。
- `view.getVisibleSize()`：读取 `Canvas` 当前能看见的宽高，用来摆棋盘和 HUD。
- `tween`：让节点在一段时间内改变缩放、位置等属性。

## 容易踩的坑

- `strict` 关闭，`strictPropertyInitialization` 也关闭，所以 `private g: Graphics = null;` 可以。
- 按名字从 `'cc'` 导入需要的接口。
- 一个节点保留一个 `UITransform`；`Graphics`、`Label` 和 `Sprite` 在缺少时会自己加上。
- `Color` 构造函数接收 0..255；`Color.WHITE`、`Color.BLACK`、`Color.RED` 等存在但是共享的，改之前先复制（`Color.RED.clone()`）。
- 格子位置存成整数，只在绘制时换算成像素。
