## ADDED Requirements

### Requirement: EventBus is a singleton Phaser EventEmitter
EventBus SHALL 是 Phaser.Events.EventEmitter 的单例实例，在 core/EventBus.js 中创建并默认导出。

#### Scenario: Single instance across modules
- **WHEN** 两个不同模块分别执行 `import EventBus from './core/EventBus.js'`
- **THEN** 两者获得同一个 EventBus 实例

### Requirement: Events use predefined constant names
所有事件名 SHALL 在独立的常量文件中定义为字符串常量，禁止使用魔法字符串。

#### Scenario: Events imported from constants
- **WHEN** 审查任何 EventBus.emit/on 调用
- **THEN** 事件名字符串应来自导入的事件常量，而非直接硬编码

### Requirement: Component communication via events only
系统间通信 SHALL 仅通过 EventBus 事件进行。一个系统不得直接调用另一个系统的公开方法。

#### Scenario: BallSystem does not call BrickSystem directly
- **WHEN** 审查 BallSystem（或 BallView/CollisionController）的代码
- **THEN** 不存在对 brickSystem.removeBrick、brickStore.damage 的引用（仅通过事件通信的除外）

#### Scenario: Scene lifecycle manages listener cleanup
- **WHEN** 场景切换时
- **THEN** 旧场景中注册的 EventBus 监听器必须被移除，防止内存泄漏

### Requirement: Event protocol is documented
所有有效事件名、触发方、监听方和携带数据 SHALL 在 design.md 的事件协议表中完整记录。

#### Scenario: Protocol table is comprehensive
- **WHEN** 新增一个跨系统事件
- **THEN** design.md 的事件协议表同步更新