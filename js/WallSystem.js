/**
 * WallSystem - 墙壁系统
 * 负责创建和管理游戏场景中的墙壁、边界
 * 包括：左、右、上墙壁（可反弹）和底部墙壁（球触底检测）
 */
class WallSystem {
    /**
     * @param {Phaser.Scene} scene - Phaser 场景引用
     */
    constructor(scene) {
        this.scene = scene;
        this.walls = [];          // 存储左、右、上墙壁
        this.bottomWall = null;   // 底部墙壁（用于检测球触底）
    }

    /**
     * 创建墙壁系统
     * @param {number} gridOffsetX - 网格X偏移量
     * @param {number} gridOffsetY - 网格Y偏移量
     * @param {number} gridWidth - 网格宽度
     * @param {number} gridHeight - 网格高度
     */
    create(gridOffsetX, gridOffsetY, gridWidth, gridHeight) {
        // 1. 绘制网格边框和辅助线
        this.createBorders(gridOffsetX, gridOffsetY, gridWidth, gridHeight);
        // 2. 创建物理墙壁
        this.createWalls(gridOffsetX, gridOffsetY, gridWidth, gridHeight);
    }

    /**
     * 绘制网格边框和分割线
     * @private
     */
    createBorders(gridOffsetX, gridOffsetY, gridWidth, gridHeight) {
        // 创建图形对象用于绘制
        const gridBorder = this.scene.add.graphics();

        // 绘制外边框
        gridBorder.lineStyle(2, GRID_BORDER_COLOR, 0.8);
        gridBorder.strokeRect(gridOffsetX, gridOffsetY, gridWidth, gridHeight);

        // 绘制垂直分割线（列分隔）
        for (let i = 0; i <= GRID_COLS; i++) {
            const x = gridOffsetX + i * CELL_SIZE;
            gridBorder.lineStyle(1, GRID_BORDER_COLOR, 0.4);
            gridBorder.beginPath();
            gridBorder.moveTo(x, gridOffsetY);
            gridBorder.lineTo(x, gridOffsetY + gridHeight);
            gridBorder.strokePath();
        }

        // 绘制水平分割线（行分隔）
        for (let i = 0; i <= GRID_ROWS; i++) {
            const y = gridOffsetY + i * CELL_SIZE;
            gridBorder.lineStyle(1, GRID_BORDER_COLOR, 0.4);
            gridBorder.beginPath();
            gridBorder.moveTo(gridOffsetX, y);
            gridBorder.lineTo(gridOffsetX + gridWidth, y);
            gridBorder.strokePath();
        }
    }

    /**
     * 创建物理墙壁（碰撞体）
     * @private
     */
    createWalls(gridOffsetX, gridOffsetY, gridWidth, gridHeight) {
        // 左侧墙壁
        const leftWall = this.scene.add.rectangle(
            gridOffsetX - WALL_THICKNESS / 2,          // X 位置
            gridOffsetY + gridHeight / 2,              // Y 位置（居中）
            WALL_THICKNESS,                             // 宽度
            gridHeight,                                 // 高度
            WALL_COLOR                                  // 颜色
        );
        this.scene.physics.add.existing(leftWall);     // 添加物理体
        leftWall.body.setImmovable(true);                // 设置不可移动
        leftWall.body.setBounce(1, 1);                  // 设置完全弹性碰撞

        // 右侧墙壁
        const rightWall = this.scene.add.rectangle(
            gridOffsetX + gridWidth + WALL_THICKNESS / 2,
            gridOffsetY + gridHeight / 2,
            WALL_THICKNESS,
            gridHeight,
            WALL_COLOR
        );
        this.scene.physics.add.existing(rightWall);
        rightWall.body.setImmovable(true);
        rightWall.body.setBounce(1, 1);

        // 顶部墙壁
        const topWall = this.scene.add.rectangle(
            gridOffsetX + gridWidth / 2,
            gridOffsetY - WALL_THICKNESS / 2,
            gridWidth + WALL_THICKNESS * 2,
            WALL_THICKNESS,
            WALL_COLOR
        );
        this.scene.physics.add.existing(topWall);
        topWall.body.setImmovable(true);
        topWall.body.setBounce(1, 1);

        // 底部墙壁（特殊处理：静态物体，用于检测球触底）
        const bottomWall = this.scene.add.rectangle(
            gridOffsetX + gridWidth / 2,
            gridOffsetY + gridHeight + WALL_THICKNESS / 2,
            gridWidth + WALL_THICKNESS * 2,
            WALL_THICKNESS,
            BOTTOM_WALL_COLOR
        );
        // 第二个参数 true 表示创建静态物理体
        this.scene.physics.add.existing(bottomWall, true);

        // 保存墙壁引用
        this.walls = [leftWall, rightWall, topWall];
        this.bottomWall = bottomWall;
    }

    /**
     * 获取左、右、上墙壁数组
     * @returns {Phaser.GameObjects.Rectangle[]} 墙壁数组
     */
    getWalls() {
        return this.walls;
    }

    /**
     * 获取底部墙壁
     * @returns {Phaser.GameObjects.Rectangle} 底部墙壁
     */
    getBottomWall() {
        return this.bottomWall;
    }
}
