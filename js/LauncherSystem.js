/**
 * LauncherSystem - 发射器系统
 * 负责创建和管理发射器 UI，包括：
 * - 发射器底座（显示当前位置）
 * - 角度控制滑块（拖拽调整发射角度）
 * - 轨迹预测线（显示球的运动路径）
 */
class LauncherSystem {
    /**
     * @param {Phaser.Scene} scene - Phaser 场景引用
     */
    constructor(scene) {
        this.scene = scene;

        // 发射器位置
        this.launcherX = 0;   // 发射器X坐标
        this.launcherY = 0;   // 发射器Y坐标
        this.launchAngle = -90; // 发射角度（度）

        // 拖拽状态
        this.isDragging = false;  // 是否正在拖拽滑块

        // 外部引用
        this.walls = null;       // 墙壁数组
        this.bottomWall = null;   // 底部墙壁
        this.bricks = null;       // 砖块数组
    }

    /**
     * 初始化发射器系统
     * @param {number} gridOffsetX - 网格X偏移量
     * @param {number} gridOffsetY - 网格Y偏移量
     * @param {Phaser.GameObjects.Rectangle[]} walls - 墙壁数组
     * @param {Phaser.GameObjects.Rectangle} bottomWall - 底部墙壁
     * @param {Phaser.GameObjects.Sprite[]} bricks - 砖块数组
     */
    create(gridOffsetX, gridOffsetY, walls, bottomWall, bricks) {
        const gridWidth = GRID_COLS * CELL_SIZE;

        // 设置发射器初始位置（网格底部中央）
        this.launcherX = gridOffsetX + gridWidth / 2;
        this.launcherY = gridOffsetY + GRID_ROWS * CELL_SIZE - 8;
        this.launchAngle = -90;  // 默认向上发射

        // 保存外部引用（用于轨迹预测）
        this.walls = walls;
        this.bottomWall = bottomWall;
        this.bricks = bricks;

        // 创建发射器视觉元素
        this.createLauncher();
        // 创建滑块控制UI
        this.createSlider();
    }

    /**
     * 创建发射器视觉元素
     * @private
     */
    createLauncher() {
        // 发射器底座（球形状）
        this.launcherBase = this.scene.add.sprite(this.launcherX, this.launcherY, 'ball');
        this.launcherBase.setScale(0.8);

        // 轨迹线图形对象
        this.angleLine = this.scene.add.graphics();

        // 第一个预判球（显示第一段轨迹终点）
        this.ghostBall = this.scene.add.sprite(0, 0, 'ball');
        this.ghostBall.setAlpha(0.4);     // 半透明
        this.ghostBall.setScale(0.8);
        this.ghostBall.setVisible(false); // 默认隐藏

        // 第二个预判球（显示第二段轨迹终点，即反弹后）
        this.ghostBall2 = this.scene.add.sprite(0, 0, 'ball');
        this.ghostBall2.setAlpha(0.4);
        this.ghostBall2.setScale(0.8);
        this.ghostBall2.setVisible(false);
    }

    /**
     * 创建滑块控制UI
     * @private
     */
    createSlider() {
        // 滑块Y位置（发射器下方）
        const sliderY = this.launcherY + 50;

        // 滑块轨道
        this.sliderTrack = this.scene.add.rectangle(
            this.launcherX,
            sliderY,
            SLIDER_WIDTH,
            SLIDER_HEIGHT,
            SLIDER_COLOR
        );
        this.sliderTrack.setOrigin(0.5);

        // 滑块手柄（可拖拽）
        this.sliderHandle = this.scene.add.circle(
            this.launcherX,
            sliderY,
            SLIDER_HANDLE_RADIUS,
            HANDLE_COLOR
        );
        this.sliderHandle.setInteractive({ draggable: true });
        this.scene.input.setDraggable(this.sliderHandle);

        // 计算滑块可拖拽范围
        this.sliderMinX = this.launcherX - SLIDER_WIDTH / 2 + SLIDER_HANDLE_RADIUS;
        this.sliderMaxX = this.launcherX + SLIDER_WIDTH / 2 - SLIDER_HANDLE_RADIUS;

        // 监听拖拽事件
        this.sliderHandle.on('drag', (pointer, dragX, dragY) => {
            this.handleDrag(dragX);
        });
    }

    /**
     * 处理滑块拖拽
     * 根据拖拽位置计算发射角度
     * @private
     * @param {number} dragX - 拖拽X坐标
     */
    handleDrag(dragX) {
        // 限制拖拽范围
        dragX = Phaser.Math.Clamp(dragX, this.sliderMinX, this.sliderMaxX);
        this.sliderHandle.x = dragX;

        // 计算拖拽比例 (0-1)
        const ratio = (dragX - this.sliderMinX) / (this.sliderMaxX - this.sliderMinX);

        // 将比例转换为角度（-170 到 -10）
        this.launchAngle = LAUNCH_ANGLE_MIN + ratio * (LAUNCH_ANGLE_MAX - LAUNCH_ANGLE_MIN);

        // 更新轨迹预测线
        this.updateAngleLine();
    }

    /**
     * 更新轨迹预测线
     * 计算并绘制球的运动路径（包含一次反弹预测）
     * @private
     */
    updateAngleLine() {
        // 清空之前绘制的线条
        this.angleLine.clear();
        this.ghostBall.setVisible(false);
        this.ghostBall2.setVisible(false);

        // 如果没有在拖拽，不绘制轨迹
        if (!this.isDragging) return;

        // 将角度转换为弧度
        const angleRad = this.launchAngle * Math.PI / 180;

        // 计算方向向量
        let dirX = Math.cos(angleRad);
        let dirY = Math.sin(angleRad);

        // 用于存储碰撞信息
        let endX = this.launcherX;
        let endY = this.launcherY;
        let hitWall = null;        // 撞到的墙壁
        let hitBrick = false;      // 是否撞到砖块
        let hitBrickSide = null;   // 撞到砖块的哪一面
        const maxDist = 2000;      // 最大检测距离

        // 射线检测：查找第一个碰撞点
        for (let d = 0; d < maxDist; d++) {
            const checkX = this.launcherX + dirX * d;
            const checkY = this.launcherY + dirY * d;

            let hit = false;

            // 检查是否撞墙
            if (this.walls) {
                for (const wall of this.walls) {
                    const bounds = wall.getBounds();
                    if (checkX >= bounds.left && checkX <= bounds.right &&
                        checkY >= bounds.top && checkY <= bounds.bottom) {
                        hit = true;
                        hitWall = wall;
                        break;
                    }
                }
            }

            // 检查是否撞砖块
            if (!hit && this.bricks) {
                for (const brick of this.bricks) {
                    const bounds = brick.getBounds();
                    if (checkX >= bounds.left && checkX <= bounds.right &&
                        checkY >= bounds.top && checkY <= bounds.bottom) {
                        hit = true;
                        hitBrick = true;

                        // 判断撞到砖块的哪一面
                        const prevX = this.launcherX + dirX * (d - 2);
                        const prevY = this.launcherY + dirY * (d - 2);
                        if (prevX < bounds.left || prevX > bounds.right) {
                            hitBrickSide = 'vertical';   // 侧面
                        } else {
                            hitBrickSide = 'horizontal'; // 顶/底面
                        }
                        break;
                    }
                }
            }

            // 记录碰撞点
            if (hit) {
                endX = checkX;
                endY = checkY;
                break;
            }

            endX = checkX;
            endY = checkY;
        }

        // 计算第一个预判球的位置
        let ghostX = endX;
        let ghostY = endY;
        let isVerticalWall = false;

        if (hitWall) {
            // 判断墙壁是垂直还是水平
            const bounds = hitWall.getBounds();
            isVerticalWall = bounds.width < bounds.height;

            // 根据撞击位置调整预判球位置
            if (isVerticalWall) {
                ghostX = dirX > 0 ? endX - 8 : endX + 8;
            } else {
                ghostY = dirY > 0 ? endY - 8 : endY + 8;
            }
        } else if (hitBrick) {
            // 根据撞到的砖块面调整
            if (hitBrickSide === 'vertical') {
                ghostX = dirX > 0 ? endX - 8 : endX + 8;
            } else {
                ghostY = dirY > 0 ? endY - 8 : endY + 8;
            }
        }

        // 绘制第一段轨迹（发射点到第一个碰撞点）
        const startOffsetX = dirX * 8;
        const startOffsetY = dirY * 8;
        const startX = this.launcherX + startOffsetX;
        const startY = this.launcherY + startOffsetY;
        this.drawDashedLine(startX, startY, ghostX, ghostY);

        // 显示第一个预判球
        this.ghostBall.setPosition(ghostX, ghostY);
        this.ghostBall.setVisible(true);

        // 计算并绘制第二段轨迹（反弹后的路径）
        const hitObject = hitWall || hitBrick;
        if (hitObject) {
            // 计算反弹方向
            let bounceDirX = dirX;
            let bounceDirY = dirY;

            if (hitWall && isVerticalWall) {
                bounceDirX = -dirX;
            } else if (hitBrickSide === 'vertical') {
                bounceDirX = -dirX;
            } else {
                bounceDirY = -dirY;
            }

            // 射线检测第二段轨迹
            let secondStartX = endX + bounceDirX * 10;
            let secondStartY = endY + bounceDirY * 10;
            let secondEndX = secondStartX;
            let secondEndY = secondStartY;
            let hitWall2 = null;
            let hitBrick2 = false;
            let hitBrickSide2 = null;

            for (let d = 0; d < 800; d += 2) {
                const checkX = secondStartX + bounceDirX * d;
                const checkY = secondStartY + bounceDirY * d;

                let hit = false;

                if (this.walls) {
                    for (const wall of this.walls) {
                        if (wall === hitWall) continue; // 跳过已撞墙壁
                        const wb = wall.getBounds();
                        if (checkX >= wb.left && checkX <= wb.right &&
                            checkY >= wb.top && checkY <= wb.bottom) {
                            hit = true;
                            hitWall2 = wall;
                            break;
                        }
                    }
                }

                if (!hit && this.bricks) {
                    for (const brick of this.bricks) {
                        const bb = brick.getBounds();
                        if (checkX >= bb.left && checkX <= bb.right &&
                            checkY >= bb.top && checkY <= bb.bottom) {
                            hit = true;
                            hitBrick2 = true;

                            const prevX = secondStartX + bounceDirX * (d - 2);
                            const prevY = secondStartY + bounceDirY * (d - 2);
                            if (prevX < bb.left || prevX > bb.right) {
                                hitBrickSide2 = 'vertical';
                            } else {
                                hitBrickSide2 = 'horizontal';
                            }
                            break;
                        }
                    }
                }

                if (hit) {
                    secondEndX = checkX;
                    secondEndY = checkY;
                    break;
                }

                secondEndX = checkX;
                secondEndY = checkY;
            }

            // 计算第二个预判球位置
            let secondGhostX = secondEndX;
            let secondGhostY = secondEndY;

            if (hitWall2) {
                const bounds2 = hitWall2.getBounds();
                const isVerticalWall2 = bounds2.width < bounds2.height;

                if (isVerticalWall2) {
                    secondGhostX = bounceDirX > 0 ? secondEndX - 8 : secondEndX + 8;
                } else {
                    secondGhostY = bounceDirY > 0 ? secondEndY - 8 : secondEndY + 8;
                }
            } else if (hitBrick2) {
                if (hitBrickSide2 === 'vertical') {
                    secondGhostX = bounceDirX > 0 ? secondEndX - 8 : secondEndX + 8;
                } else {
                    secondGhostY = bounceDirY > 0 ? secondEndY - 8 : secondEndY + 8;
                }
            }

            // 绘制第二段轨迹
            this.drawDashedLine(ghostX, ghostY, secondGhostX, secondGhostY);

            // 显示第二个预判球
            this.ghostBall2.setPosition(secondGhostX, secondGhostY);
            this.ghostBall2.setVisible(true);
        }
    }

    /**
     * 绘制虚线
     * @private
     * @param {number} x1 - 起点X
     * @param {number} y1 - 起点Y
     * @param {number} x2 - 终点X
     * @param {number} y2 - 终点Y
     */
    drawDashedLine(x1, y1, x2, y2) {
        const dashLength = 10;  // 实线段长度
        const gapLength = 5;    // 间隙长度

        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist === 0) return;

        const unitX = dx / dist;
        const unitY = dy / dist;

        let currentX = x1;
        let currentY = y1;
        let drawn = 0;

        // 循环绘制虚线段
        while (drawn < dist) {
            const dashEnd = Math.min(drawn + dashLength, dist);
            this.angleLine.lineStyle(2, ANGLE_LINE_COLOR, 0.6);
            this.angleLine.beginPath();
            this.angleLine.moveTo(currentX, currentY);
            currentX = x1 + unitX * dashEnd;
            currentY = y1 + unitY * dashEnd;
            this.angleLine.lineTo(currentX, currentY);
            this.angleLine.strokePath();

            drawn = dashEnd + gapLength;
            currentX = x1 + unitX * Math.min(drawn, dist);
            currentY = y1 + unitY * Math.min(drawn, dist);
        }
    }

    /**
     * 处理指针按下事件
     * @param {Phaser.Input.Pointer} pointer - 指针对象
     */
    onPointerDown(pointer) {
        // 如果滑块不可见，不处理
        if (!this.sliderHandle.visible) return;

        // 检查是否点击了滑块附近
        const dist = Phaser.Math.Distance.Between(
            pointer.x, pointer.y,
            this.sliderHandle.x, this.sliderHandle.y
        );

        if (dist < 20) {
            this.isDragging = true;
            this.updateAngleLine();
        }
    }

    /**
     * 处理指针释放事件
     * @param {Phaser.Input.Pointer} pointer - 指针对象
     */
    onPointerUp(pointer) {
        if (this.isDragging) {
            this.isDragging = false;
            // 开始发射回合
            this.scene.startRound();
        }
    }

    /**
     * 处理指针移动事件
     * @param {Phaser.Input.Pointer} pointer - 指针对象
     */
    onPointerMove(pointer) {
        if (this.isDragging) {
            this.handleDrag(pointer.x);
        }
    }

    /**
     * 开始回合（隐藏UI，准备发射）
     */
    startRound() {
        this.launcherBase.visible = false;
        this.sliderHandle.visible = false;
        this.sliderTrack.visible = false;
        this.angleLine.clear();
        this.ghostBall.setVisible(false);
        this.ghostBall2.setVisible(false);
    }

    /**
     * 设置发射器位置
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    setLauncherPosition(x, y) {
        this.launcherX = x;
        this.launcherY = y;
        this.launcherBase.x = x;
    }

    /**
     * 隐藏发射器底座
     */
    hideLauncherBase() {
        this.launcherBase.visible = false;
    }

    /**
     * 显示发射器底座
     */
    showLauncherBase() {
        this.launcherBase.visible = true;
    }

    /**
     * 回合结束，重置UI
     */
    endRound() {
        // 重置发射角度
        this.launchAngle = -90;

        // 显示UI元素
        this.launcherBase.visible = true;
        this.sliderHandle.visible = true;
        this.sliderTrack.visible = true;

        // 将滑块恢复到中间位置
        const middleX = (this.sliderMinX + this.sliderMaxX) / 2;
        this.sliderHandle.x = middleX;
    }

    /**
     * 获取发射器X坐标
     * @returns {number}
     */
    getLauncherX() {
        return this.launcherX;
    }

    /**
     * 获取发射器Y坐标
     * @returns {number}
     */
    getLauncherY() {
        return this.launcherY;
    }

    /**
     * 获取发射角度
     * @returns {number} 角度（度）
     */
    getLaunchAngle() {
        return this.launchAngle;
    }
}
