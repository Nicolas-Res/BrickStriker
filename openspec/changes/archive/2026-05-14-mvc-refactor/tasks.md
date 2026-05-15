## 1. 准备工作

- [x] 1.1 验证当前游戏可运行：在本地服务器打开 index.html，确认所有功能正常
- [x] 1.2 创建新目录结构：`js/core/`、`js/model/`、`js/service/`、`js/view/`、`js/controller/`、`js/ui/`

## 2. 基础设施层 (core/)

- [x] 2.1 创建 `js/core/EventBus.js`：`export default new Phaser.Events.EventEmitter()`
- [x] 2.2 转换 `js/core/constants.js`：将 `js/constants.js` 所有 `const` 改为 `export const`，复制到新位置

## 3. Service 层 (service/) —— 纯函数，无副作用

- [x] 3.1 创建 `js/service/CollisionService.js`：提取 `getBounceDirection()` 和 `clampInBounds()` 纯函数
- [x] 3.2 创建 `js/service/TrajectoryService.js`：提取轨迹预测射线检测逻辑 `simulate()`
- [x] 3.3 创建 `js/service/BrickSpawnService.js`：提取砖块生成算法 `generateRow()`

## 4. Model 层 (model/) —— 纯数据

- [x] 4.1 创建 `js/model/GameState.js`：实现 `score`、`round`、`phase`、`ballsLaunched`、`activeBallCount`、触底位置追踪、`addScore()`、`startRound()`、`isRoundFinished()` 等方法
- [x] 4.2 创建 `js/model/BrickStore.js`：实现 `Map<string, BrickData>` 管理，`add()`、`damage()`、`moveAllDown()`、`spawnRow()` 方法
- [x] 4.3 创建 `js/model/LauncherModel.js`：实现 `x`、`y`、`angle`、`isDragging`、`visible` 属性和 `setAngleFromRatio()` 方法

## 5. View 层 (view/) —— Phaser 渲染

- [x] 5.1 创建 `js/view/WallView.js`：从 WallSystem 移植墙壁物理体和网格边框绘制
- [x] 5.2 创建 `js/view/BrickView.js`：监听 `brick:added/damaged/destroyed/bricks:moved` 事件，管理砖块 Sprite/Text 生命周期
- [x] 5.3 创建 `js/view/BallView.js`：实现 `launch()`、`animateToTarget()`、`remove()` 方法
- [x] 5.4 创建 `js/view/LaunchUIView.js`：从 LauncherSystem 移植发射器底座、滑块、轨迹线、预判球 UI
- [x] 5.5 创建 `js/view/ParticleView.js`：从 ParticleSystem 移植粒子发射器，监听 `ball:hit-brick` 事件触发特效
- [x] 5.6 创建 `js/view/ScoreUIView.js`：监听 `score:changed` 事件更新分数文本

## 6. Controller 层 (controller/) —— 游戏规则

- [x] 6.1 创建 `js/controller/CollisionController.js`：实现 `bindWallCollision()`、`bindBottomCollision()`、`bindBrickCollision()`，在碰撞回调中调用 Service + 修改 Model + emit 事件
- [x] 6.2 创建 `js/controller/GameController.js`：实现 `startRound()`（从 MainScene 移植）、`_checkRoundEnd()`、`setupGameOver()`
- [x] 6.3 创建 `js/controller/InputController.js`：实现拖拽交互（pointerdown/move/up），驱动 LauncherModel 角度变化，emit `launcher:release`

## 7. 入口与场景整合

- [x] 7.1 创建 `js/main.js`：从 index.html 移植 Phaser 配置，重写 MainScene 为纯协调器（创建 Model → View → Controller，绑定事件），添加 shutdown 清理
- [x] 7.2 重构 `js/ui/GameOverScene.js`：添加 ES Module import，其他逻辑不变

## 8. 切换与验证

- [x] 8.1 修改 `index.html`：删除 8 个旧 `<script>` 标签，替换为 `<script type="module" src="js/main.js">`
- [x] 8.2 启动本地服务器，验证完整游戏流程
- [x] 8.3 验证无控制台错误、无 Phaser 物理异常

## 9. 清理旧代码

- [x] 9.1 删除旧文件：`js/constants.js`、`js/WallSystem.js`、`js/BrickSystem.js`、`js/LauncherSystem.js`、`js/ParticleSystem.js`、`js/BallSystem.js`、`js/GameOverScene.js`、`js/MainScene.js`
- [x] 9.2 最终验证：重启服务器，完整走一遍游戏流程，确认功能与重构前完全一致