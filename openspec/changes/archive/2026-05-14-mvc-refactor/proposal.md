## Why

当前 BrickStriker 项目采用全局变量 + 紧耦合的单体架构，所有系统通过 `this.scene.xxxSystem` 直接互相调用，MainScene 承担上帝对象角色。随着计划中的新功能（道具系统、关卡编辑器等）加入，现有架构将迅速变得不可维护。此次重构在功能完全不变的前提下，引入 ES Module 模块化和 MVC 分层架构，为后续扩展奠定基础。

## What Changes

- 引入 ES Module 模块系统，替代全局 script 标签加载顺序依赖
- 创建 `model/` 层：GameState、BrickStore、LauncherModel —— 纯数据，零 Phaser 依赖
- 创建 `view/` 层：WallView、BrickView、BallView、LaunchUIView、ParticleView、ScoreUIView —— 唯一使用 Phaser API 的层
- 创建 `controller/` 层：GameController、InputController、CollisionController —— 游戏规则与事件分发
- 创建 `service/` 层：CollisionService、TrajectoryService、BrickSpawnService —— 纯函数计算
- 引入 EventBus（基于 Phaser EventEmitter）解耦系统间通信
- 消除 MainScene 上帝对象，转为纯协调器
- 从 BallSystem 中拆分碰撞处理、砖块伤害、分数管理、粒子特效触发等职责
- 提取重复的碰撞计算逻辑到 CollisionService
- 整理 constants.js 为命名导出模块
- **BREAKING**: 所有旧 `js/*.js` 文件将被删除，由新目录结构替代

## Capabilities

### New Capabilities
- `game-core`: 游戏核心循环（回合生命周期、分数管理、碰撞处理、游戏结束判定）
- `model-layer`: MVC 数据层——纯 JS 数据模型，可序列化，零 Phaser 依赖
- `view-layer`: MVC 渲染层——Phaser GameObject/Sprite 的创建、更新、销毁
- `controller-layer`: MVC 控制层——输入处理、碰撞响应、游戏规则编排
- `service-layer`: 纯函数服务层——碰撞计算、轨迹预测、砖块生成算法
- `event-bus`: 事件总线——系统间解耦通信，替代直接方法调用
- `es-module-system`: ES Module 模块加载——显式依赖关系，静态分析友好

### Modified Capabilities
<!-- 无现有 capability，无需修改 -->

## Impact

- **文件结构**: `js/` 下现有 8 个文件 → 替换为 `js/` 下 5 个子目录约 20 个文件
- **入口点**: `index.html` 中 8 个 `<script>` 标签 → 1 个 `<script type="module">`
- **Phaser 场景**: `MainScene` 重写为轻量协调器；`GameOverScene` 仅增加 ES Module 导入
- **外部依赖**: 无新增依赖，EventBus 复用 Phaser 内置 `EventEmitter`
- **浏览器兼容**: 所有现代浏览器原生支持 ES Module
- **游戏体验**: 完全不变——相同的玩法、相同的视觉、相同的物理行为