/**
 * MainScene - 主游戏场景
 * 负责游戏的初始化、各系统协调、回合管理、输入事件处理
 * 是整个游戏的入口和核心控制器
 */
class MainScene extends Phaser.Scene {
    /**
     * 构造函数
     * 使用 'MainScene' 作为场景唯一标识
     */
    constructor() {
        super({ key: 'MainScene' });
    }

    /**
     * 预加载资源
     * 在场景开始前加载所有需要的图片资源
     */
    preload() {
        // 加载球图片
        this.load.image('ball', 'assets/kenney_puzzle-pack/png/ballGrey.png');

        // 加载各种颜色砖块图片
        this.load.image('brick_blue', 'assets/kenney_puzzle-pack/png/element_blue_square.png');
        this.load.image('brick_green', 'assets/kenney_puzzle-pack/png/element_green_square.png');
        this.load.image('brick_yellow', 'assets/kenney_puzzle-pack/png/element_yellow_square.png');
        this.load.image('brick_red', 'assets/kenney_puzzle-pack/png/element_red_square.png');
        this.load.image('brick_purple', 'assets/kenney_puzzle-pack/png/element_purple_square.png');

        // 加载粒子特效图片
        this.load.image('particle_burst', 'assets/kenney_puzzle-pack/png/selectorC.png');
    }

    /**
     * 创建游戏场景
     * 初始化所有游戏系统、UI、输入事件
     */
    create() {
        // ==================== 计算网格位置 ====================
        // 网格宽度和高度
        const gridWidth = GRID_COLS * CELL_SIZE;
        const gridHeight = GRID_ROWS * CELL_SIZE;

        // 计算网格在屏幕中的居中位置
        this.gridOffsetX = (this.scale.width - gridWidth) / 2;
        this.gridOffsetY = (this.scale.height - gridHeight) / 2 - 30;

        // 分数显示位置（网格上方中央）
        const scoreTextX = this.scale.width / 2;
        const scoreTextY = this.gridOffsetY / 2;

        // ==================== 初始化各个系统 ====================

        // 1. 创建墙壁系统
        this.wallSystem = new WallSystem(this);
        this.wallSystem.create(this.gridOffsetX, this.gridOffsetY, gridWidth, gridHeight);

        // 2. 创建砖块系统
        this.brickSystem = new BrickSystem(this);
        this.brickSystem.create(this.gridOffsetX, this.gridOffsetY);

        // 3. 创建发射器系统
        this.launcherSystem = new LauncherSystem(this);
        this.launcherSystem.create(
            this.gridOffsetX,
            this.gridOffsetY,
            this.wallSystem.getWalls(),           // 传递墙壁引用
            this.wallSystem.getBottomWall(),       // 传递底部墙壁
            this.brickSystem.getBricks()          // 传递砖块数组
        );

        // 4. 创建球系统
        this.ballSystem = new BallSystem(this);

        // 5. 创建粒子特效系统
        this.particleSystem = new ParticleSystem(this);

        // ==================== 创建UI元素 ====================
        // 分数显示文本
        this.scoreText = this.add.text(scoreTextX, scoreTextY, '得分: 0', {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#ffcc00',
            fontStyle: 'bold'
        });
        this.scoreText.setOrigin(0.5);

        // ==================== 设置输入事件监听 ====================
        // 指针移动事件
        this.input.on('pointermove', this.onPointerMove, this);
        // 指针按下事件
        this.input.on('pointerdown', this.onPointerDown, this);
        // 指针释放事件
        this.input.on('pointerup', this.onPointerUp, this);

        // 回合定时器引用
        this.roundTimer = null;
        this.roundEndTimer = null;
    }

    /**
     * 处理指针按下事件
     * 转发给发射器系统处理
     * @param {Phaser.Input.Pointer} pointer - 指针对象
     */
    onPointerDown(pointer) {
        this.launcherSystem.onPointerDown(pointer);
    }

    /**
     * 处理指针释放事件
     * 转发给发射器系统处理
     * @param {Phaser.Input.Pointer} pointer - 指针对象
     */
    onPointerUp(pointer) {
        this.launcherSystem.onPointerUp(pointer);
    }

    /**
     * 处理指针移动事件
     * 转发给发射器系统处理
     * @param {Phaser.Input.Pointer} pointer - 指针对象
     */
    onPointerMove(pointer) {
        this.launcherSystem.onPointerMove(pointer);
    }

    /**
     * 开始回合
     * 触发球的发射流程
     */
    startRound() {
        // 重置球系统状态
        this.ballSystem.startRound();
        // 隐藏发射器UI
        this.launcherSystem.startRound();

        // 获取发射位置（优先使用球系统记录的触底位置）
        let launcherX = this.ballSystem.getLauncherX();
        let launcherY = this.ballSystem.getLauncherY();

        // 如果没有触底位置，使用发射器默认位置
        if (launcherX === null || launcherY === null) {
            launcherX = this.launcherSystem.getLauncherX();
            launcherY = this.launcherSystem.getLauncherY();
        } else {
            // 更新发射器位置并显示
            this.launcherSystem.setLauncherPosition(launcherX, launcherY);
            this.launcherSystem.showLauncherBase();
        }

        // 获取发射角度
        const launchAngle = this.launcherSystem.getLaunchAngle();

        // 获取碰撞检测所需的物体引用
        const walls = this.wallSystem.getWalls();
        const bottomWall = this.wallSystem.getBottomWall();
        const bricks = this.brickSystem.getBricks();

        // 每回合发射的球数量
        const ballsPerRound = 20;

        // 循环发射球（带延迟）
        for (let i = 0; i < ballsPerRound; i++) {
            this.time.delayedCall(i * BALL_LAUNCH_DELAY, () => {
                // 获取最新发射角度（允许玩家在发射过程中调整）
                const angle = this.launcherSystem.getLaunchAngle();
                // 发射球
                this.ballSystem.launchBall(launcherX, launcherY, angle, walls, bottomWall, bricks);

                // 最后一个球发射后隐藏发射器底座
                if (i === ballsPerRound - 1) {
                    this.launcherSystem.hideLauncherBase();
                }
            });
        }

        // 启动回合结束检测定时器
        this.roundEndTimer = this.time.addEvent({
            delay: 500,                // 每500ms检查一次
            callback: () => {
                this.checkRoundEnd();
            },
            repeat: -1                // 无限重复
        });
    }

    /**
     * 检查回合是否结束
     * 回合结束条件：所有球已发射 且 所有球都已返回
     * @private
     */
    checkRoundEnd() {
        // 获取已发射球数和活跃球数
        const launched = this.ballSystem.getBallsLaunchedThisRound();
        const active = this.ballSystem.getActiveBallCount();

        // 判断回合是否结束
        if (launched >= BALL_COUNT && active === 0) {
            // 1. 回合结束，重置发射器UI
            this.launcherSystem.endRound();

            // 2. 砖块下移一行
            this.brickSystem.moveBricksDown();

            // 3. 检查是否有砖块到达最后一行（游戏结束条件）
            if (this.brickSystem.checkBricksAtLastRow()) {
                // 获取最终分数
                const finalScore = this.ballSystem.getScore();
                // 切换到游戏结束场景
                this.scene.start('GameOverScene', { gameType: 'gameover', score: finalScore });
                return;
            }

            // 4. 清理定时器
            if (this.roundEndTimer) {
                this.roundEndTimer.remove();
                this.roundEndTimer = null;
            }
            if (this.roundTimer) {
                this.roundTimer.remove();
                this.roundTimer = null;
            }
        }
    }
}
