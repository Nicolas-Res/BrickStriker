## ADDED Requirements

### Requirement: Model layer is Phaser-free
Model 层中的所有类 SHALL 不引用任何 Phaser API，不创建 Phaser 对象，不调用任何 Phaser 方法。

#### Scenario: GameState does not import Phaser
- **WHEN** 审查 GameState.js 的 import 语句
- **THEN** 不存在 `import ... from 'phaser'` 或类似的 Phaser 引用

#### Scenario: Model can be serialized
- **WHEN** 对 GameState 和 BrickStore 调用 JSON.stringify
- **THEN** 返回有效的 JSON 字符串，包含所有游戏状态

### Requirement: GameState tracks global state
GameState SHALL 持有并管理游戏的全局状态：分数、回合数、阶段、球计数、触底位置。

#### Scenario: Track balls launched and active
- **WHEN** BallView 发射一个球
- **THEN** GameState.ballsLaunched 和 activeBallCount 都增加 1

#### Scenario: Detect round finish
- **WHEN** ballsLaunched >= BALL_COUNT 且 activeBallCount == 0
- **THEN** GameState.isRoundFinished() 返回 true

### Requirement: BrickStore manages brick data
BrickStore SHALL 以 Map 结构管理所有砖块数据（col, row, health, lastHitTime），支持 O(1) 查找、受伤、下移、生成。

#### Scenario: Brick damage with debounce
- **WHEN** 对同一砖块在 50ms 内连续调用 damage
- **THEN** 第二次调用不造成伤害，返回 false

#### Scenario: Brick destroyed on zero health
- **WHEN** 对 health=1 的砖块调用 damage
- **THEN** 砖块从 Store 中移除，emit brick:destroyed 事件

### Requirement: LauncherModel tracks launcher state
LauncherModel SHALL 持有发射器的位置、角度、拖拽状态和可见性。

#### Scenario: Angle from slider ratio
- **WHEN** 调用 setAngleFromRatio(0.5)
- **THEN** angle 被设为 LAUNCH_ANGLE_MIN 到 LAUNCH_ANGLE_MAX 的中点值