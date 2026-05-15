import EventBus from '../core/EventBus.js';
import { BALL_COUNT, BALL_LAUNCH_DELAY, INITIAL_BRICK_ROWS } from '../core/constants.js';

class GameController {
    constructor(scene, gameState, brickStore, launcherModel) {
        this.scene = scene;
        this.gameState = gameState;
        this.brickStore = brickStore;
        this.launcherModel = launcherModel;
        this._roundEndTimer = null;

        EventBus.on('launcher:release', this.startRound, this);
        EventBus.on('ball:removed-render', this._onBallRemoved, this);
    }

    initBricks() {
        for (let row = 0; row < INITIAL_BRICK_ROWS; row++) {
            this.brickStore.spawnRow(row);
        }
    }

    startRound() {
        this.gameState.startRound();
        EventBus.emit('round:start', {});

        let lx = this.gameState.firstBallBottomX;
        let ly = this.gameState.firstBallBottomY;
        if (lx === null) { lx = this.launcherModel.x; ly = this.launcherModel.y; }

        for (let i = 0; i < BALL_COUNT; i++) {
            this.scene.time.delayedCall(i * BALL_LAUNCH_DELAY, () => {
                const angle = this.launcherModel.angle;
                EventBus.emit('ball:launch', { x: lx, y: ly, angle });
                this.gameState.recordBallLaunched();

                if (i === BALL_COUNT - 1) {
                    EventBus.emit('launcher:hide', {});
                }
            });
        }

        this._roundEndTimer = this.scene.time.addEvent({
            delay: 500,
            callback: () => this._checkRoundEnd(),
            repeat: -1
        });
    }

    _onBallRemoved() {
        this.gameState.recordBallRemoved();
    }

    _checkRoundEnd() {
        if (!this.gameState.isRoundFinished()) return;

        this.gameState.finishRound();
        if (this._roundEndTimer) {
            this._roundEndTimer.remove();
            this._roundEndTimer = null;
        }

        EventBus.emit('round:end', {});
        this.brickStore.moveAllDown();
        this.brickStore.spawnRow(0);
    }

    setupGameOver() {
        EventBus.on('game:over', ({ reason }) => {
            this.gameState.toGameOver();
            const score = this.gameState.score;
            this.scene.scene.start('GameOverScene', {
                gameType: 'gameover',
                score: score
            });
        });
    }

    destroy() {
        EventBus.off('launcher:release', this.startRound, this);
        EventBus.off('ball:removed-render', this._onBallRemoved, this);
        if (this._roundEndTimer) {
            this._roundEndTimer.remove();
            this._roundEndTimer = null;
        }
    }
}

export default GameController;