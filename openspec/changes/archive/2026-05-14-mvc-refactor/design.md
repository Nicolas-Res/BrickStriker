## Context

BrickStriker 是一款基于 Phaser 3 的打砖块游戏。当前架构为单一 HTML 页面通过 `<script>` 标签加载 8 个 JS 文件，所有类均为全局作用域，系统间通过 `this.scene.xxxSystem` 直接耦合。MainScene 担任上帝对象，BallSystem 承担了碰撞处理、砖块伤害、计分、粒子特效、发射器位置更新等多重职责。

重构目标：在功能完全不变的前提下，引入 ES Module 和 MVC 分层架构，为后续功能扩展（道具系统、关卡编辑器等）提供可维护的基础。

**当前架构图:**
```
MainScene (上帝对象)
  ├── WallSystem       ← 被动提供物理体
  ├── BrickSystem      ← 被动管理砖块
  ├── LauncherSystem   ← UI + 拖拽 → 调用 scene.startRound()
  ├── BallSystem       ← 碰撞回调中做所有事（反弹/伤害/粒子/分数/位置）
  └── ParticleSystem   ← 被动提供特效
```

## Goals / Non-Goals

**Goals:**
- 引入 ES Module，建立显式依赖关系图
- 引入 MVC 分层：Model(纯数据) / View(Phaser 渲染) / Controller(游戏规则) / Service(纯计算)
- 引入 EventBus 解耦系统间通信，消除 `this.scene.xxx` 跨系统调用
- 消除 MainScene 上帝对象，转为纯协调器
- 拆分 BallSystem 的多重职责
- 提取重复的碰撞计算为 CollisionService 纯函数
- 游戏功能、视觉、物理行为完全不变

**Non-Goals:**
- 不引入任何第三方框架或构建工具
- 不修改游戏规则（分数机制、碰撞物理、砖块生成规则）
- 不修改 UI 样式和布局
- 不修改 Phaser 版本或 CDN 源
- 不在本次重构中添加新功能

## Decisions

### 决策 1: MVC 而非 ECS

**选择:** MVC（Model-View-Controller）

**备选:** ECS（Entity-Component-System）

**理由:**
- 本项目实体类型极少（球、砖块、墙壁、发射器），ECS 的"数据驱动大量实体"优势体现不出来
- ECS 与 Phaser 的 GameObject 体系有根本性冲突（位置/纹理/物理体由 Phaser 管理 vs ECS 的 Component 管理），需要大量桥接代码
- MVC 的 Model/View 分离已足够解决当前耦合问题
- MVC 团队熟悉度高，后续接手维护更容易
- 同时借用了 ECS 的 Component 思想——Phaser 的 `setData()` 已经是轻量级 Component 系统，保留使用

### 决策 2: EventBus 基于 Phaser EventEmitter

**选择:** 复用 Phaser 内置 `Phaser.Events.EventEmitter` 作为全局 EventBus

**备选:** 第三方库（mitt、EventEmitter3）或自建

**理由:**
- Phaser 已通过 CDN 加载，不引入新依赖
- API 简单（`on/off/emit/once`），满足所有需求
- 与 Phaser 场景生命周期天然兼容

### 决策 3: Model 层不依赖 Phaser

**选择:** Model 层（GameState、BrickStore、LauncherModel）为纯 JavaScript 数据类，零 Phaser 依赖

**备选:** Model 层持有 Phaser 对象引用

**理由:**
- 纯数据可序列化为 JSON → 未来支持存档/读档
- 可独立单元测试，不需要 Phaser 环境
- View 层通过 EventBus 监听 Model 变化自动更新，实现单向数据流
- BrickStore 使用 `Map<string, BrickData>` 而非数组，便于 O(1) 查找

### 决策 4: 碰撞物理在 Controller 层处理

**选择:** CollisionController 作为 Phaser 物理回调的处理入口：
  - 同步部分（反弹计算、速度修正）直接操作 Phaser 物理体
  - 游戏规则部分（砖块受伤、分数更新）通过 Model + EventBus

**备选:** 碰撞逻辑全放 BallView 或全放 Service

**理由:**
- 物理反弹必须同步完成（同一帧），不能异步或延迟
- 游戏规则触发（分数、特效、UI）通过事件异步通知，不阻塞物理
- CollisionController 是"物理引擎 → 游戏规则"的适配器

### 决策 5: 新增 main.js 作为统一入口

**选择:** 创建 `js/main.js`，包含 Phaser 配置、MainScene 类定义、`new Phaser.Game()` 启动

**备选:** Phaser 配置保留在 `index.html` 中

**理由:**
- ES Module 入口必须是一个 JS 文件
- 所有 import 依赖在一处声明，依赖关系图清晰
- Phaser 配置与游戏逻辑同属 JS 层，不应混在 HTML 中

### 决策 6: 分层文件组织

**选择:**
```
js/
  main.js                 入口
  core/                   EventBus.js, constants.js
  model/                  GameState.js, BrickStore.js, LauncherModel.js
  service/                CollisionService.js, TrajectoryService.js, BrickSpawnService.js
  view/                   WallView.js, BrickView.js, BallView.js, LaunchUIView.js, ParticleView.js, ScoreUIView.js
  controller/             GameController.js, InputController.js, CollisionController.js
  ui/                     GameOverScene.js
```

**理由:**
- 每个目录对应一个架构层，职责边界清晰
- 文件名清楚地表达了类在架构中的角色
- 新开发者可以快速定位代码（"我要改砖块渲染 → view/BrickView.js"）

## Risks / Trade-offs

- **[风险] ES Module 的 CORS 限制:** `<script type="module">` 通过 `file://` 协议加载会报 CORS 错误。→ **缓解**: 用户当前使用本地 HTTP 服务器，不受此影响。在 README 中注明。
- **[风险] 重构引入 Bug:** 大量代码重写可能导致功能回归。→ **缓解**: 新代码在独立文件中编写，直到最终切换 `index.html` 前旧代码不受影响。每个 View/Controller 完成后可单独验证。
- **[风险] EventBus 事件名拼写错误:** 字符串事件名无编译时检查。→ **缓解**: 所有事件名定义在 `core/events.js` 中作为常量导出。
- **[风险] Phaser 场景切换时事件泄漏:** 旧的 EventBus 监听器可能在场景切换后仍然存活。→ **缓解**: 每个 View/Controller 提供 `destroy()` 方法，MainScene 的 `shutdown` 事件中调用。
- **[取舍] 文件数量增加:** 8 个文件 → ~20 个文件。→ **取舍**: 每个文件更小更专注，遵循单一职责原则，总体可维护性提升。
- **[取舍] 不再向后兼容:** 旧 `js/*.js` 将被删除。→ **取舍**: 本项目为单人开发，无外部依赖旧 API。

## Migration Plan

采用**新旧代码共存直到切换**的策略：

1. **Phase 1: 基础设施（不修改旧代码）**
   - 创建 `core/`、`service/` → 纯新文件，零风险
2. **Phase 2: Model 层（不修改旧代码）**
   - 创建 `model/` → 纯数据类，零风险
3. **Phase 3: View 层（不修改旧代码）**
   - 逐个创建 `view/` → 与旧 System 并存
4. **Phase 4: Controller 层（不修改旧代码）**
   - 创建 `controller/` → 与旧 System 并存
5. **Phase 5: 入口 + 场景整合**
   - 创建 `main.js` → 使用新架构运行
6. **Phase 6: 切换 index.html**
   - 唯一一次修改旧代码 → 替换 `<script>` 标签
   - 验证游戏完全可运行
7. **Phase 7: 清理旧代码**
   - 删除 `js/` 下旧文件
   - 最终验证

**回滚策略:** 在 Phase 6 之前，随时可以停止，旧代码完全不受影响。Phase 6 之后，恢复 index.html 中的旧 `<script>` 标签即可回滚。

## Event Protocol (事件协议)

完整的事件通信协议。所有事件名定义为 `core/events.js` 中的常量：

| 事件名 | 触发方 | 监听方 | 数据 |
|--------|--------|--------|------|
| `round:start` | GameController | BallView, LauncherModel, ParticleView | `{}` |
| `round:end` | GameController | BrickStore, LaunchUIView | `{}` |
| `ball:launch` | GameController | BallView, CollisionController | `{x, y, angle}` |
| `ball:hit-brick` | CollisionController | ParticleView | `{ballX, ballY, brickId, brickSprite}` |
| `ball:hit-bottom` | CollisionController | LaunchUIView | `{x, y}` |
| `ball:removed-render` | BallView | GameController | `{active}` |
| `ball:removed` | GameState | GameController | `{active}` |
| `brick:added` | BrickStore | BrickView | `{id, col, row, health}` |
| `brick:damaged` | BrickStore | BrickView | `{id, health}` |
| `brick:destroyed` | BrickStore | BrickView, GameState | `{id, col, row}` |
| `bricks:moved` | BrickStore | BrickView | `{moved: [{id, row}]}` |
| `score:changed` | GameState | ScoreUIView | `{score}` |
| `launcher:release` | InputController | GameController | `{}` |
| `launcher:hide` | GameController | LaunchUIView | `{}` |
| `game:over` | BrickStore | GameController | `{reason}` |

## Open Questions

- ~~ESM 与 Phaser CDN 的兼容性~~ → 已验证：Phaser CDN 加载后 `window.Phaser` 全局可用，ES Module 中可直接引用
- ~~BrickStore 使用 Map 还是数组~~ → 已决定使用 Map，O(1) 查找，砖块 id 为 `brick_{col}_{row}_{timestamp}_{random}`
- BrickView 的 `getPhaserGroup()` 和 BallView 的 `getPhaserGroup()` 如何传递给 CollisionController → 通过 MainScene 在 `ball:launch` 事件中注入