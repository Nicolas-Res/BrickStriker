class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });
    }

    preload() {
        this.load.image('ball', 'assets/kenney_puzzle-pack/png/ballGrey.png');
    }

    create() {
        const gridWidth = GRID_COLS * CELL_SIZE;
        const gridHeight = GRID_ROWS * CELL_SIZE;
        
        this.gridOffsetX = (this.scale.width - gridWidth) / 2;
        this.gridOffsetY = (this.scale.height - gridHeight) / 2 - 30;
        
        this.wallSystem = new WallSystem(this);
        this.wallSystem.create(this.gridOffsetX, this.gridOffsetY, gridWidth, gridHeight);
        
        this.launcherSystem = new LauncherSystem(this);
        this.launcherSystem.create(this.gridOffsetX, this.gridOffsetY);
        
        this.brickSystem = new BrickSystem(this);
        this.brickSystem.create(this.gridOffsetX, this.gridOffsetY);
        
        this.ballSystem = new BallSystem(this);
        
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
        
        const launcherX = this.launcherSystem.getLauncherX();
        const launcherY = this.launcherSystem.getLauncherY();
        const launchAngle = this.launcherSystem.getLaunchAngle();
        const walls = this.wallSystem.getWalls();
        const bottomWall = this.wallSystem.getBottomWall();
        const bricks = this.brickSystem.getBricks();
        
        const ballsPerRound = 10;
        
        this.ballSystem.launchBall(launcherX, launcherY, launchAngle, walls, bottomWall, bricks);
        
        this.roundTimer = this.time.addEvent({
            delay: 50,
            callback: () => {
                const angle = this.launcherSystem.getLaunchAngle();
                this.ballSystem.launchBall(launcherX, launcherY, angle, walls, bottomWall, bricks);
            },
            repeat: ballsPerRound - 2
        });
        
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
        
        if (launched >= 10 && active === 0) {
            this.launcherSystem.endRound();
            this.brickSystem.moveBricksDown();
            
            if (this.brickSystem.checkBricksAtLastRow()) {
                this.scene.start('GameOverScene', { gameType: 'gameover' });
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
