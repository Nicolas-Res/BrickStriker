## ADDED Requirements

### Requirement: View layer uses only Phaser API for rendering
View 层 SHALL 是所有 Phaser GameObject/Sprite/Graphics 创建和操作的唯一位置。控制器和 Model 层不直接创建 Phaser 对象。

#### Scenario: BrickView creates sprites on brick:added event
- **WHEN** EventBus 触发 brick:added 事件
- **THEN** BrickView 创建对应的 Phaser Sprite 和 Text 对象并加入物理系统

#### Scenario: BallView creates ball sprites
- **WHEN** EventBus 触发 ball:launch 事件
- **THEN** BallView 创建球 Sprite，设置物理属性（速度、弹性、圆形碰撞体）

### Requirement: View updates via EventBus listeners
View 层 SHALL 通过监听 EventBus 事件来更新渲染，不主动轮询 Model。

#### Scenario: Brick texture updates on damage
- **WHEN** EventBus 触发 brick:damaged 事件（health 变化）
- **THEN** BrickView 更新对应 Sprite 的纹理和文字

#### Scenario: Score text updates on score change
- **WHEN** EventBus 触发 score:changed 事件
- **THEN** ScoreUIView 更新显示文本

### Requirement: View provides Phaser groups for collision
View 层 SHALL 暴露 `getPhaserGroup()` 方法，返回 Phaser 物理体数组供 CollisionController 绑定碰撞。

#### Scenario: BrickView returns active brick sprites
- **WHEN** 调用 brickView.getPhaserGroup()
- **THEN** 返回当前所有活跃砖块的 Phaser Sprite 数组

### Requirement: WallView creates walls and grid borders
WallView SHALL 负责创建左、右、上、下四个墙壁的物理体和网格边框图形。

#### Scenario: Walls are immovable with full bounce
- **WHEN** WallView 创建墙壁
- **THEN** 左、右、上墙壁 body.immmovable=true, body.bounce=(1,1)

### Requirement: ParticleView creates hit effects
ParticleView SHALL 监听 ball:hit-brick 事件，在砖块被击中位置创建粒子爆炸特效。

#### Scenario: Particle burst on brick hit
- **WHEN** EventBus 触发 ball:hit-brick 事件
- **THEN** ParticleView 在事件坐标处创建 15 个粒子，颜色匹配砖块纹理