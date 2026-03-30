/**
 * BrickSystem - 砖块系统
 * 负责砖块的创建、生成、移动、销毁等生命周期管理
 * 砖块具有生命值，不同生命值显示不同颜色
 */
class BrickSystem {
    /**
     * @param {Phaser.Scene} scene - Phaser 场景引用
     */
    constructor(scene) {
        this.scene = scene;
        this.bricks = [];  // 存储所有砖块

        // 砖块文字颜色映射（根据纹理颜色选择对比色）
        this.textColors = {
            'brick_red': '#6b1010',      // 红色砖块配深红色文字
            'brick_purple': '#4a2d5c',   // 紫色砖块配深紫色文字
            'brick_blue': '#2a5a8c',      // 蓝色砖块配深蓝色文字
            'brick_green': '#3a5c10',    // 绿色砖块配深绿色文字
            'brick_yellow': '#785c00'    // 黄色砖块配棕色文字
        };
    }

    /**
     * 初始化砖块系统
     * @param {number} gridOffsetX - 网格X偏移量
     * @param {number} gridOffsetY - 网格Y偏移量
     */
    create(gridOffsetX, gridOffsetY) {
        this.gridOffsetX = gridOffsetX;
        this.gridOffsetY = gridOffsetY;

        // 生成初始砖块行
        for (let row = 0; row < INITIAL_BRICK_ROWS; row++) {
            this.spawnBrickRow(row);
        }
    }

    /**
     * 生成一行砖块
     * 随机选择 0-4 个位置生成砖块
     * @param {number} rowOffset - 行偏移量（0 表示最顶部）
     */
    spawnBrickRow(rowOffset) {
        // 创建列位置数组 [0, 1, 2, ..., 7]
        const positions = [];
        for (let col = 0; col < GRID_COLS; col++) {
            positions.push(col);
        }

        // 随机打乱位置顺序
        Phaser.Utils.Array.Shuffle(positions);

        // 随机决定生成 0-4 个砖块
        const maxBricks = Phaser.Math.Between(0, 4);

        // 在随机位置上生成砖块
        for (let i = 0; i < maxBricks; i++) {
            const col = positions[i];                                    // 列位置
            const health = Phaser.Math.Between(BRICK_MIN_HEALTH, BRICK_MAX_HEALTH);  // 随机生命值
            this.createBrick(col, rowOffset, health);
        }
    }

    /**
     * 创建单个砖块
     * @param {number} col - 所在列 (0-7)
     * @param {number} row - 所在行 (0-9)
     * @param {number} health - 生命值
     * @returns {Phaser.GameObjects.Sprite} 创建的砖块对象
     */
    createBrick(col, row, health) {
        // 计算砖块的中心坐标
        const x = this.gridOffsetX + col * CELL_SIZE + CELL_SIZE / 2;
        const y = this.gridOffsetY + row * CELL_SIZE + CELL_SIZE / 2;

        // 根据生命值选择纹理颜色
        let textureKey;
        if (health <= 10) {
            textureKey = 'brick_blue';       // 蓝色 - 最低生命
        } else if (health <= 20) {
            textureKey = 'brick_green';      // 绿色
        } else if (health <= 30) {
            textureKey = 'brick_yellow';     // 黄色
        } else if (health <= 40) {
            textureKey = 'brick_red';        // 红色
        } else {
            textureKey = 'brick_purple';     // 紫色 - 最高生命
        }

        // 创建砖块精灵
        const brick = this.scene.add.sprite(x, y, textureKey);
        // 缩放到单元格大小
        brick.setScale(CELL_SIZE / brick.width);
        // 设置渲染层级（确保在底层元素之上）
        brick.setDepth(10);

        // 获取对应文字颜色
        const textColor = this.textColors[textureKey] || '#000000';

        // 在砖块中心显示生命值文字
        const text = this.scene.add.text(x, y, health.toString(), {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: textColor,
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(20);  // 文字层级高于砖块

        // 添加物理属性
        this.scene.physics.add.existing(brick);
        brick.body.setImmovable(true);      // 砖块不可被推动
        brick.body.setAllowGravity(false);  // 不受重力影响

        // 使用 Phaser 的数据系统存储游戏数据
        brick.setData('health', health);    // 当前生命值
        brick.setData('col', col);           // 所在列
        brick.setData('row', row);           // 所在行
        brick.setData('text', text);         // 关联的文字对象
        brick.setData('lastHitTime', 0);     // 上次被击中时间（防抖动）

        // 添加到砖块数组
        this.bricks.push(brick);
        return brick;
    }

    /**
     * 所有砖块下移一行，并在顶部生成新行
     */
    moveBricksDown() {
        // 遍历所有砖块，使其下移
        for (let brick of this.bricks) {
            // 更新行数据
            const row = brick.getData('row');
            brick.setData('row', row + 1);

            // 更新Y坐标
            brick.y += CELL_SIZE;

            // 同步物理体位置
            if (brick.body) {
                brick.body.y = brick.y;
            }

            // 同步文字位置
            const text = brick.getData('text');
            if (text) {
                text.y = brick.y;
            }
        }

        // 在顶部生成新的一行砖块
        this.spawnBrickRow(0);
    }

    /**
     * 获取所有砖块数组
     * @returns {Phaser.GameObjects.Sprite[]} 砖块数组
     */
    getBricks() {
        return this.bricks;
    }

    /**
     * 检查是否有砖块到达最后一行
     * 如果有砖块到达最后一行，游戏结束
     * @returns {boolean} 是否到达最后一行
     */
    checkBricksAtLastRow() {
        const lastRow = GRID_ROWS - 1;  // 最后一行索引（9）
        for (let brick of this.bricks) {
            if (brick.getData('row') >= lastRow) {
                return true;
            }
        }
        return false;
    }

    /**
     * 移除砖块（被击毁时调用）
     * @param {Phaser.GameObjects.Sprite} brick - 要移除的砖块
     * @returns {boolean} 是否成功移除
     */
    removeBrick(brick) {
        // 从数组中移除
        const index = this.bricks.indexOf(brick);
        if (index > -1) {
            this.bricks.splice(index, 1);
        }

        // 销毁关联的文字对象
        const text = brick.getData('text');
        if (text) {
            text.destroy();
        }

        // 销毁砖块对象
        brick.destroy();
        return true;
    }
}
