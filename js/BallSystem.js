/**
 * BallSystem - 球系统
 * 负责球的创建、发射、物理运动、碰撞检测、计分等核心游戏逻辑
 * 球是游戏的核心交互元素，负责击碎砖块并获取分数
 */
class BallSystem {
    /**
     * @param {Phaser.Scene} scene - Phaser 场景引用
     */
    constructor(scene) {
        this.scene = scene;

        // 球相关数据
        this.activeBalls = [];           // 当前活跃的球数组
        this.ballsLaunchedThisRound = 0; // 本回合已发射的球数量
        this.score = 0;                  // 当前分数

        // 第一个触底球的位置（用于设置下一回合发射点）
        this.firstBallX = null;
        this.firstBallY = null;
        this.hasBallTouchedBottom = false;  // 是否有球触底
    }

    /**
     * 增加分数
     * @param {number} points - 要增加的分数
     */
    addScore(points) {
        this.score += points;
        // 更新分数显示
        if (this.scene.scoreText) {
            this.scene.scoreText.setText('得分: ' + this.score);
        }
    }

    /**
     * 获取当前分数
     * @returns {number}
     */
    getScore() {
        return this.score;
    }

    /**
     * 重置分数
     */
    resetScore() {
        this.score = 0;
        if (this.scene.scoreText) {
            this.scene.scoreText.setText('得分: 0');
        }
    }

    /**
     * 发射单个球
     * 创建球精灵，设置物理属性，并添加碰撞检测
     * @param {number} launcherX - 发射点X坐标
     * @param {number} launcherY - 发射点Y坐标
     * @param {number} launchAngle - 发射角度（度）
     * @param {Phaser.GameObjects.Rectangle[]} walls - 墙壁数组
     * @param {Phaser.GameObjects.Rectangle} bottomWall - 底部墙壁
     * @param {Phaser.GameObjects.Sprite[]} bricks - 砖块数组
     */
    launchBall(launcherX, launcherY, launchAngle, walls, bottomWall, bricks) {
        // 检查是否还有球可以发射
        if (this.ballsLaunchedThisRound >= BALL_COUNT) return;

        // 增加发射计数
        this.ballsLaunchedThisRound++;

        // 创建球精灵
        const ball = this.scene.add.sprite(launcherX, launcherY, 'ball');
        ball.setScale(0.8);

        // 添加物理属性
        this.scene.physics.add.existing(ball, false);
        // 设置圆形碰撞体（半径8.8）
        ball.body.setCircle(8.8, 0, 0);

        // 设置球的速度和方向
        const speed = LAUNCHER_SPEED;
        const angleRad = launchAngle * Math.PI / 180;
        ball.body.setVelocity(
            Math.cos(angleRad) * speed,
            Math.sin(angleRad) * speed
        );

        // 设置物理属性
        ball.body.setBounce(1, 1);    // 完全弹性碰撞
        ball.body.setFriction(0, 0);  // 无摩擦
        ball.body.setDrag(0, 0);      // 无阻力

        // 记录上次反弹时间（用于防抖动）
        ball.lastBounceTime = 0;

        // 添加到活跃球数组
        this.activeBalls.push(ball);

        // ==================== 墙壁碰撞处理 ====================
        this.scene.physics.add.collider(ball, walls, (ball, wall) => {
            const currentTime = this.scene.time.now;

            // 防抖动：30ms内不重复处理同一次碰撞
            if (currentTime - ball.lastBounceTime < 30) return;
            ball.lastBounceTime = currentTime;

            // 标记刚与墙壁碰撞（防止后续砖块碰撞干扰）
            ball.justHitWall = true;
            setTimeout(() => { ball.justHitWall = false; }, 50);

            // 获取墙壁边界
            const wallBounds = wall.getBounds();
            const ballRadius = ball.width * ball.scaleX / 2;

            // 计算球心到墙壁矩形最近点的距离
            const closestX = Math.max(wallBounds.left, Math.min(ball.x, wallBounds.right));
            const closestY = Math.max(wallBounds.top, Math.min(ball.y, wallBounds.bottom));

            const distX = ball.x - closestX;
            const distY = ball.y - closestY;
            const distanceSquared = distX * distX + distY * distY;

            // 如果球心在墙壁内部或非常接近拐角
            if (distanceSquared < ballRadius * ballRadius) {
                // 计算最小平移向量，将球推出墙壁
                const distance = Math.sqrt(distanceSquared);
                let pushX, pushY;

                if (distance === 0) {
                    // 球心在墙壁内部，随机推出
                    pushX = ballRadius;
                    pushY = ballRadius;
                } else {
                    pushX = (distX / distance) * (ballRadius - distance + 1);
                    pushY = (distY / distance) * (ballRadius - distance + 1);
                }

                // 确定反弹方向
                const overlapLeft = ball.x - wallBounds.left;
                const overlapRight = wallBounds.right - ball.x;
                const overlapTop = ball.y - wallBounds.top;
                const overlapBottom = wallBounds.bottom - ball.y;

                const minOverlapX = Math.min(overlapLeft, overlapRight);
                const minOverlapY = Math.min(overlapTop, overlapBottom);

                // 根据碰撞位置决定反弹方向
                if (minOverlapX < minOverlapY) {
                    // 左右碰撞，水平反弹
                    ball.body.velocity.x *= -1;
                    // 将球推出墙壁
                    if (pushX !== 0) {
                        ball.x += Math.sign(pushX) * Math.max(Math.abs(pushX), 1);
                    }
                } else {
                    // 上下碰撞，垂直反弹
                    ball.body.velocity.y *= -1;
                    // 将球推出墙壁
                    if (pushY !== 0) {
                        ball.y += Math.sign(pushY) * Math.max(Math.abs(pushY), 1);
                    }
                }
            } else {
                // 传统碰撞检测（球与墙壁边缘碰撞）
                const ballBounds = ball.getBounds();
                const ballCenterX = ballBounds.centerX;
                const ballCenterY = ballBounds.centerY;
                const wallCenterX = wallBounds.centerX;
                const wallCenterY = wallBounds.centerY;

                const overlapX = Math.abs(ballCenterX - wallCenterX);
                const overlapY = Math.abs(ballCenterY - wallCenterY);

                const halfBallWidth = ballBounds.width / 2;
                const halfBallHeight = ballBounds.height / 2;
                const halfWallWidth = wallBounds.width / 2;
                const halfWallHeight = wallBounds.height / 2;

                const overlapXAmount = halfBallWidth + halfWallWidth - overlapX;
                const overlapYAmount = halfBallHeight + halfWallHeight - overlapY;

                if (overlapXAmount < overlapYAmount) {
                    ball.body.velocity.x *= -1;
                } else {
                    ball.body.velocity.y *= -1;
                }
            }

            // 确保球始终在游戏边界内
            const gridOffsetX = ball.scene.gridOffsetX || 0;
            const gridWidth = ball.scene.gridWidth || 800;
            const gridOffsetY = ball.scene.gridOffsetY || 0;
            const gridHeight = ball.scene.gridHeight || 600;

            if (ball.x < gridOffsetX + ballRadius) {
                ball.x = gridOffsetX + ballRadius;
                ball.body.velocity.x = Math.abs(ball.body.velocity.x);
            }
            if (ball.x > gridOffsetX + gridWidth - ballRadius) {
                ball.x = gridOffsetX + gridWidth - ballRadius;
                ball.body.velocity.x = -Math.abs(ball.body.velocity.x);
            }
            if (ball.y < gridOffsetY + ballRadius) {
                ball.y = gridOffsetY + ballRadius;
                ball.body.velocity.y = Math.abs(ball.body.velocity.y);
            }
        });

        // ==================== 底部墙壁碰撞处理（球触底） ====================
        this.scene.physics.add.collider(ball, bottomWall, (ball) => {
            // 记录第一个触底球的位置
            if (!this.hasBallTouchedBottom) {
                this.hasBallTouchedBottom = true;
                this.firstBallX = ball.x;
                this.firstBallY = ball.y;

                // 更新发射器位置
                if (this.scene.launcherSystem) {
                    this.scene.launcherSystem.setLauncherPosition(this.firstBallX, this.firstBallY);
                    this.scene.launcherSystem.showLauncherBase();
                }
            }

            // 球触底后，动画移动到第一个球的位置，然后消失
            if (this.firstBallX !== null && this.firstBallY !== null) {
                ball.body.enable = false;  // 禁用物理
                this.scene.tweens.add({
                    targets: ball,
                    x: this.firstBallX,
                    y: this.firstBallY,
                    alpha: 0,         // 渐隐
                    scale: 0.3,       // 缩小
                    duration: 300,    // 动画时长
                    ease: 'Power2',
                    onComplete: () => {
                        this.removeBall(ball);
                    }
                });
            } else {
                this.removeBall(ball);
            }
        });

        // ==================== 砖块碰撞处理 ====================
        this.scene.physics.add.collider(ball, bricks, (ball, brick) => {
            const currentTime = this.scene.time.now;
            const lastHitTime = brick.getData('lastHitTime') || 0;

            // 防抖动：防止球在同一砖块上连续反弹
            if (currentTime - lastHitTime < 50) return;
            brick.setData('lastHitTime', currentTime);

            // 创建击中特效
            if (this.scene.particleSystem) {
                const currentTexture = brick.texture.key;
                const brickScale = brick.scale;
                this.scene.particleSystem.createBrickHitEffect(brick.x, brick.y, currentTexture, brickScale);
            }

            // 计算碰撞方向（与墙壁碰撞类似）
            const ballBounds = ball.getBounds();
            let brickBounds;

            // 获取砖块边界（优先使用物理体大小）
            if (brick.body && brick.body.width && brick.body.height) {
                brickBounds = new Phaser.Geom.Rectangle(
                    brick.x - brick.body.width / 2,
                    brick.y - brick.body.height / 2,
                    brick.body.width,
                    brick.body.height
                );
            } else {
                brickBounds = brick.getBounds();
            }

            const ballCenterX = ballBounds.centerX;
            const ballCenterY = ballBounds.centerY;
            const brickCenterX = brickBounds.centerX;
            const brickCenterY = brickBounds.centerY;

            const overlapX = Math.abs(ballCenterX - brickCenterX);
            const overlapY = Math.abs(ballCenterY - brickCenterY);

            const halfBallWidth = ballBounds.width / 2;
            const halfBallHeight = ballBounds.height / 2;
            const halfBrickWidth = brickBounds.width / 2;
            const halfBrickHeight = brickBounds.height / 2;

            const overlapXAmount = halfBallWidth + halfBrickWidth - overlapX;
            const overlapYAmount = halfBallHeight + halfBrickHeight - overlapY;

            // 反弹：如果刚碰撞过墙壁，保持墙壁碰撞的反弹方向
            if (ball.justHitWall) {
                // 墙壁碰撞已经处理了反弹，这里不再重复处理
            } else if (overlapXAmount < overlapYAmount) {
                ball.body.velocity.x *= -1;
            } else {
                ball.body.velocity.y *= -1;
            }

            // 砖块碰撞后再次检查边界（防止穿墙）
            const ballRadius = ball.width * ball.scaleX / 2;
            const gridOffsetX = ball.scene.gridOffsetX || 0;
            const gridWidth = ball.scene.gridWidth || 800;
            const gridOffsetY = ball.scene.gridOffsetY || 0;

            if (ball.x < gridOffsetX + ballRadius) {
                ball.x = gridOffsetX + ballRadius;
                ball.body.velocity.x = Math.abs(ball.body.velocity.x);
            }
            if (ball.x > gridOffsetX + gridWidth - ballRadius) {
                ball.x = gridOffsetX + gridWidth - ballRadius;
                ball.body.velocity.x = -Math.abs(ball.body.velocity.x);
            }
            if (ball.y < gridOffsetY + ballRadius) {
                ball.y = gridOffsetY + ballRadius;
                ball.body.velocity.y = Math.abs(ball.body.velocity.y);
            }

            // 处理砖块受伤
            const health = brick.getData('health');
            if (health > 0) {
                const newHealth = health - 1;
                brick.setData('health', newHealth);

                if (newHealth > 0) {
                    // 更新砖块外观（根据新生命值更换颜色）
                    let textureKey;
                    if (newHealth <= 10) {
                        textureKey = 'brick_blue';
                    } else if (newHealth <= 20) {
                        textureKey = 'brick_green';
                    } else if (newHealth <= 30) {
                        textureKey = 'brick_yellow';
                    } else if (newHealth <= 40) {
                        textureKey = 'brick_red';
                    } else {
                        textureKey = 'brick_purple';
                    }
                    brick.setTexture(textureKey);

                    // 更新生命值文字
                    const text = brick.getData('text');
                    if (text) {
                        text.setText(newHealth.toString());
                        const textColors = this.scene.brickSystem.textColors;
                        text.setColor(textColors[textureKey] || '#000000');
                    }
                } else {
                    // 砖块被摧毁，延迟处理确保碰撞回调完成
                    this.scene.time.delayedCall(50, () => {
                        const brickSystem = this.scene.brickSystem;
                        if (brickSystem.removeBrick(brick)) {
                            this.addScore(1);  // 加1分
                        }
                    });
                }
            }
        });
    }

    /**
     * 移除球
     * @param {Phaser.GameObjects.Sprite} ball - 要移除的球
     */
    removeBall(ball) {
        const index = this.activeBalls.indexOf(ball);
        if (index > -1) {
            this.activeBalls.splice(index, 1);
        }
        ball.destroy();
    }

    /**
     * 获取本回合已发射的球数
     * @returns {number}
     */
    getBallsLaunchedThisRound() {
        return this.ballsLaunchedThisRound;
    }

    /**
     * 获取所有活跃球
     * @returns {Phaser.GameObjects.Sprite[]}
     */
    getActiveBalls() {
        return this.activeBalls;
    }

    /**
     * 开始新回合，重置球相关状态
     */
    startRound() {
        this.ballsLaunchedThisRound = 0;
        this.activeBalls = [];
        this.firstBallX = null;
        this.firstBallY = null;
        this.hasBallTouchedBottom = false;
    }

    /**
     * 获取第一个触底球的X坐标（下一发射点）
     * @returns {number|null}
     */
    getLauncherX() {
        return this.firstBallX;
    }

    /**
     * 获取第一个触底球的Y坐标（下一发射点）
     * @returns {number|null}
     */
    getLauncherY() {
        return this.firstBallY;
    }

    /**
     * 获取已发射球数
     * @returns {number}
     */
    getBallsLaunched() {
        return this.ballsLaunchedThisRound;
    }

    /**
     * 获取当前活跃球数量
     * @returns {number}
     */
    getActiveBallCount() {
        return this.activeBalls.length;
    }

    /**
     * 检查是否所有球都已发射
     * @returns {boolean}
     */
    isAllBallsLaunched() {
        return this.ballsLaunchedThisRound >= BALL_COUNT;
    }

    /**
     * 检查回合是否结束
     * 回合结束条件：所有球已发射且所有球都返回
     * @returns {boolean}
     */
    isRoundEnded() {
        return this.isAllBallsLaunched() && this.activeBalls.length === 0;
    }
}
