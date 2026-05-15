## ADDED Requirements

### Requirement: GameController manages round lifecycle
GameController SHALL 控制回合的开始、进行和结束。它监听 launcher:release 启动发射，监听 ball:removed-render 检测回合结束。

#### Scenario: Start round on launcher release
- **WHEN** 收到 launcher:release 事件
- **THEN** GameController 启动 BALL_COUNT 个球的延迟发射序列，每 BALL_LAUNCH_DELAY 发射一个

#### Scenario: Check round end on ball removed
- **WHEN** 收到 ball:removed-render 事件且 ballsLaunched >= BALL_COUNT 且 activeCount == 0
- **THEN** GameController 停用检测定时器，触发 round:end 事件，调用 brickStore.moveAllDown()

#### Scenario: Game over on bricks at bottom
- **WHEN** 收到 game:over 事件
- **THEN** GameController 切换场景到 GameOverScene 并传递最终分数

### Requirement: InputController handles user input
InputController SHALL 管理滑块拖拽交互，包括指针按下、移动、释放。

#### Scenario: Start dragging on handle click
- **WHEN** 指针在滑块手柄 20px 范围内按下
- **THEN** isDragging 设为 true，角度跟踪线激活

#### Scenario: Update angle on drag movement
- **WHEN** 拖拽中指针移动
- **THEN** LauncherModel 的角度根据滑块位置比例更新

#### Scenario: Trigger launch on pointer release
- **WHEN** 拖拽中指针释放
- **THEN** isDragging 设为 false，emit launcher:release 事件

### Requirement: CollisionController bridges physics and game rules
CollisionController SHALL 为每个发射的球绑定三类 Phaser 碰撞回调（墙壁、底部、砖块），在回调中处理物理反弹（同步）和游戏规则（通过 EventBus 异步）。

#### Scenario: Wall collision computes bounce
- **WHEN** 球与墙壁发生 Phaser 碰撞
- **THEN** CollisionService 计算反弹方向，球的速度对应分量反转，球被钳制在网格边界内

#### Scenario: Brick collision triggers damage and effects
- **WHEN** 球与砖块发生 Phaser 碰撞
- **THEN** 球反弹，emit ball:hit-brick 事件，BrickStore.damage 被调用来处理砖块受伤