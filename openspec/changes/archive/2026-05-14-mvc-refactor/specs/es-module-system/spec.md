## ADDED Requirements

### Requirement: ES Module entry point
游戏 SHALL 通过 `js/main.js` 作为单一 ES Module 入口点，该文件负责 Phaser 配置和 `new Phaser.Game()` 启动。

#### Scenario: index.html loads single module
- **WHEN** 浏览器加载 index.html
- **THEN** `<script type="module" src="js/main.js">` 是所有游戏 JS 的唯一入口

### Requirement: Explicit dependency imports
每个模块 SHALL 通过 `import` 语句显式声明所有依赖，禁止依赖全局变量或 script 标签加载顺序。

#### Scenario: No implicit global dependencies
- **WHEN** 审查任意模块文件
- **THEN** 所有使用的外部类/函数/常量均通过 import 引入

### Requirement: Named exports for clarity
模块 SHALL 使用命名导出（export const/class/function），IDE 可提供自动补全和跳转。

#### Scenario: constants.js uses named exports
- **WHEN** 审查 constants.js
- **THEN** 所有常量使用 `export const NAME = value` 形式

### Requirement: Complete file extensions in imports
所有 import 路径 SHALL 包含 `.js` 扩展名，符合浏览器原生 ES Module 规范。

#### Scenario: All imports have .js extension
- **WHEN** 审查任意模块文件的 import 语句
- **THEN** 所有本地导入路径以 `.js` 结尾

### Requirement: Phaser remains a global CDN dependency
Phaser 库 SHALL 继续通过 CDN `<script>` 标签加载为 `window.Phaser` 全局变量，ES Module 中直接引用全局 `Phaser` 对象。

#### Scenario: Phaser accessible in modules
- **WHEN** ES Module 中执行 `this.scene.physics.add.collider(...)`
- **THEN** Phaser API 正常工作，无需 import Phaser