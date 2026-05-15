## ADDED Requirements

### Requirement: Game round lifecycle
游戏核心 SHALL 管理完整的回合生命周期：空闲 → 发射 → 检测中 → 结束/继续。

#### Scenario: Start a new round
- **WHEN** 玩家释放拖拽滑块
- **THEN** 游戏进入 launching 阶段，按 BALL_COUNT 和 BALL_LAUNCH_DELAY 间隔发射球

#### Scenario: All balls returned
- **WHEN** 已发射球数等于 BALL_COUNT 且活跃球数为 0
- **THEN** 系统判定回合结束，触发砖块下移和游戏结束检测

#### Scenario: Bricks reach bottom row
- **WHEN** 任一砖块的 row 达到 GRID_ROWS - 1
- **THEN** 游戏切换到 GameOverScene，携带最终分数

### Requirement: Score management
游戏核心 SHALL 管理分数的增加、显示和重置。

#### Scenario: Score increment on brick destruction
- **WHEN** 砖块生命值降为 0
- **THEN** 分数增加 1，UI 即时更新

#### Scenario: Score reset on new game
- **WHEN** 游戏重新开始
- **THEN** 分数归零，UI 显示 "得分: 0"

### Requirement: Collision handling
游戏核心 SHALL 处理球与墙壁、底部墙壁、砖块三类碰撞。

#### Scenario: Ball bounces off wall
- **WHEN** 球触碰左右或顶部墙壁
- **THEN** 球的速度分量在碰撞方向上反转，球保持在网格边界内

#### Scenario: Ball hits bottom wall
- **WHEN** 球触碰底部墙壁
- **THEN** 球以动画形式移动到第一个触底球位置后消失，第一个触底位置被记录

#### Scenario: Ball hits brick
- **WHEN** 球触碰砖块
- **THEN** 球反弹，砖块生命值减 1，触发粒子特效

### Requirement: Brick spawning
游戏核心 SHALL 在指定条件生成砖块：游戏初始和每回合结束时。

#### Scenario: Initial brick generation
- **WHEN** 游戏开始
- **THEN** 在顶部 INITIAL_BRICK_ROWS 行随机生成 0-4 个砖块，生命值在 BRICK_MIN_HEALTH 到 BRICK_MAX_HEALTH 之间

#### Scenario: New row after round
- **WHEN** 回合结束
- **THEN** 所有现有砖块下移一行，顶部生成新砖块行