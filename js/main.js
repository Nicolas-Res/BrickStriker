import EventBus from './core/EventBus.js';
import { GRID_COLS, GRID_ROWS, CELL_SIZE } from './core/constants.js';

import GameState from './model/GameState.js';
import BrickStore from './model/BrickStore.js';
import LauncherModel from './model/LauncherModel.js';

import WallView from './view/WallView.js';
import BrickView from './view/BrickView.js';
import BallView from './view/BallView.js';
import LaunchUIView from './view/LaunchUIView.js';
import ParticleView from './view/ParticleView.js';
import ScoreUIView from './view/ScoreUIView.js';

import CollisionController from './controller/CollisionController.js';
import GameController from './controller/GameController.js';
import InputController from './controller/InputController.js';

import GameOverScene from './ui/GameOverScene.js';

class MainScene extends Phaser.Scene {
    constructor() { super({ key: 'MainScene' }); }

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
        const gridW = GRID_COLS * CELL_SIZE;
        const gridH = GRID_ROWS * CELL_SIZE;
        const ox = (this.scale.width - gridW) / 2;
        const oy = (this.scale.height - gridH) / 2 - 30;

        this.gameState = new GameState();
        this.brickStore = new BrickStore();
        this.launcherModel = new LauncherModel();

        this.wallView = new WallView(this, ox, oy, gridW, gridH);
        this.gridBounds = { ox, oy, gridW, gridH };

        this.brickView = new BrickView(this, ox, oy);
        this.ballView = new BallView(this);
        this.launchUIView = new LaunchUIView(this, this.launcherModel, ox, oy);
        this.particleView = new ParticleView(this);
        this.scoreUIView = new ScoreUIView(this, ox, oy);

        this.gameController = new GameController(this, this.gameState, this.brickStore, this.launcherModel);
        this.inputController = new InputController(this, this.launcherModel, this.launchUIView);
        this.collisionController = new CollisionController(this, this.gameState, this.brickStore, this.gridBounds);

        this.gameController.initBricks();
        this.gameController.setupGameOver();
        this.collisionController.setBallView(this.ballView);

        this._onBallLaunch = ({ x, y, angle }) => {
            const ball = this.ballView.launch(x, y, angle);
            this.collisionController.bindWallCollision(ball, this.wallView.getWalls(), this.wallView.getGridBounds());
            this.collisionController.bindBottomCollision(ball, this.wallView.getBottomWall());
            this.collisionController.bindBrickCollision(ball, this.brickView.getPhaserGroup(), this.wallView.getGridBounds());
        };
        EventBus.on('ball:launch', this._onBallLaunch, this);
    }

    shutdown() {
        EventBus.off('ball:launch', this._onBallLaunch, this);
        this.gameController.destroy();
        this.inputController.destroy();
        this.brickView.destroy();
        this.launchUIView.destroy();
        this.particleView.destroy();
        this.scoreUIView.destroy();
    }
}

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 900,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 }, debug: false }
    },
    scene: [GameOverScene, MainScene]
};

const game = new Phaser.Game(config);