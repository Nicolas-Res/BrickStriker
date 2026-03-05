class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });
    }

    preload() {
        this.load.image('ball', 'assets/kenney_puzzle-pack/png/ballGrey.png');
        this.load.image('brick_blue', 'assets/kenney_puzzle-pack/png/element_blue_square.png');
        this.load.image('brick_green', 'assets/kenney_puzzle-pack/png/element_green_square.png');
        this.load.image('brick_yellow', 'assets/kenney_puzzle-pack/png/element_yellow_square.png');
        this.load.image('brick_red', 'assets/kenney_puzzle-pack/png/element_red_square.png');
        this.load.image('brick_purple', 'assets/kenney_puzzle-pack/png/element_purple_square.png');
        this.load.image('particle_burst', 'assets/kenney_puzzle-pack/png/selectorC.png');
    }

    create() {
        const gridWidth = GRID_COLS * CELL_SIZE;
        const gridHeight = GRID_ROWS * CELL_SIZE;
        
        this.gridOffsetX = (this.scale.width - gridWidth) / 2;
        this.gridOffsetY = (this.scale.height - gridHeight) / 2 - 30;
        
        const scoreTextX = this.scale.width / 2;
        const scoreTextY = this.gridOffsetY / 2;
        
        this.wallSystem = new WallSystem(this);
        this.wallSystem.create(this.gridOffsetX, this.gridOffsetY, gridWidth, gridHeight);
        
        this.brickSystem = new BrickSystem(this);
        this.brickSystem.create(this.gridOffsetX, this.gridOffsetY);
        
        this.launcherSystem = new LauncherSystem(this);
        this.launcherSystem.create(
            this.gridOffsetX, 
            this.gridOffsetY,
            this.wallSystem.getWalls(),
            this.wallSystem.getBottomWall(),
            this.brickSystem.getBricks()
        );
        
        this.ballSystem = new BallSystem(this);
        
        this.particleSystem = new ParticleSystem(this);
        
        this.scoreText = this.add.text(scoreTextX, scoreTextY, '得分: 0', {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#ffcc00',
            fontStyle: 'bold'
        });
        this.scoreText.setOrigin(0.5);
        
        this.input.on('pointermove', this.onPointerMove, this);
        this.input.on('pointerdown', this.onPointerDown, this);
        this.input.on('pointerup', this.onPointerUp, this);
        
        this.roundTimer = null;
        this.roundEndTimer = null;
    }

    onPointerDown(pointer) {
        this.launcherSystem.onPointerDown(pointer);
    }

    onPointerUp(pointer) {
        this.launcherSystem.onPointerUp(pointer);
    }

    onPointerMove(pointer) {
        this.launcherSystem.onPointerMove(pointer);
    }

    startRound() {
        this.ballSystem.startRound();
        this.launcherSystem.startRound();
        
        let launcherX = this.ballSystem.getLauncherX();
        let launcherY = this.ballSystem.getLauncherY();
        
        if (launcherX === null || launcherY === null) {
            launcherX = this.launcherSystem.getLauncherX();
            launcherY = this.launcherSystem.getLauncherY();
        } else {
            this.launcherSystem.setLauncherPosition(launcherX, launcherY);
            this.launcherSystem.showLauncherBase();
        }
        
        const launchAngle = this.launcherSystem.getLaunchAngle();
        const walls = this.wallSystem.getWalls();
        const bottomWall = this.wallSystem.getBottomWall();
        const bricks = this.brickSystem.getBricks();
        
        const ballsPerRound = 20;
        
        for (let i = 0; i < ballsPerRound; i++) {
            this.time.delayedCall(i * BALL_LAUNCH_DELAY, () => {
                const angle = this.launcherSystem.getLaunchAngle();
                this.ballSystem.launchBall(launcherX, launcherY, angle, walls, bottomWall, bricks);
                
                if (i === ballsPerRound - 1) {
                    this.launcherSystem.hideLauncherBase();
                }
            });
        }
        
        this.roundEndTimer = this.time.addEvent({
            delay: 500,
            callback: () => {
                this.checkRoundEnd();
            },
            repeat: -1
        });
    }

    checkRoundEnd() {
        const launched = this.ballSystem.getBallsLaunchedThisRound();
        const active = this.ballSystem.getActiveBallCount();
        
        if (launched >= BALL_COUNT && active === 0) {
            this.launcherSystem.endRound();
            this.brickSystem.moveBricksDown();
            
            if (this.brickSystem.checkBricksAtLastRow()) {
                const finalScore = this.ballSystem.getScore();
                this.scene.start('GameOverScene', { gameType: 'gameover', score: finalScore });
                return;
            }
            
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
