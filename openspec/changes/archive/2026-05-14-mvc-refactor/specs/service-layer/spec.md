## ADDED Requirements

### Requirement: Service functions are pure
Service 层中所有导出函数 SHALL 为纯函数：相同输入产生相同输出，无副作用，不读取或修改外部状态，不调用 Phaser API。

#### Scenario: CollisionService is stateless
- **WHEN** 用相同参数多次调用 getBounceDirection
- **THEN** 每次返回相同结果

#### Scenario: TrajectoryService is deterministic
- **WHEN** 用相同的 origin、angle、walls、bricks 多次调用 simulate
- **THEN** 每次返回相同的 segments 和 ghostBalls

### Requirement: CollisionService computes bounce direction
CollisionService SHALL 提供 `getBounceDirection(ballBounds, targetBounds)` 函数，根据两个矩形的重叠量判断反弹方向。

#### Scenario: Horizontal overlap smaller → flip X
- **WHEN** 球从侧面接近墙壁，X 方向重叠小于 Y 方向
- **THEN** 返回 { flipX: true, flipY: false }

#### Scenario: Vertical overlap smaller → flip Y
- **WHEN** 球从上方/下方接近，Y 方向重叠小于 X 方向
- **THEN** 返回 { flipX: false, flipY: true }

### Requirement: TrajectoryService predicts ball path
TrajectoryService SHALL 提供 `simulate(originX, originY, angleDeg, walls, bricks)` 函数，通过射线检测预测球的运动路径，返回最多两段轨迹。

#### Scenario: Single segment when no collision
- **WHEN** 射线在 2000px 内未碰到墙壁或砖块
- **THEN** 返回 1 段轨迹，无 ghostBall2

#### Scenario: Two segments with wall bounce
- **WHEN** 射线碰到墙壁
- **THEN** 返回 2 段轨迹，第二段为反弹后方向

### Requirement: BrickSpawnService generates brick rows
BrickSpawnService SHALL 提供 `generateRow(count?)` 函数，返回一行砖块的配置数组。

#### Scenario: Random positions with configurable count
- **WHEN** 调用 generateRow(3)
- **THEN** 返回 3 个砖块配置，每个包含 col 和 health，col 均不重复

#### Scenario: Default count is random 0-4
- **WHEN** 调用 generateRow() 不传参数
- **THEN** 返回 0-4 个砖块配置，health 在 BRICK_MIN_HEALTH 到 BRICK_MAX_HEALTH 之间