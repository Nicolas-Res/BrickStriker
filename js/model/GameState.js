import EventBus from '../core/EventBus.js';
import { BALL_COUNT } from '../core/constants.js';

class GameState {
    constructor() {
        this.score = 0;
        this.round = 0;
        this.phase = 'idle';
        this.ballsLaunched = 0;
        this.activeBallCount = 0;
        this.firstBallBottomX = null;
        this.firstBallBottomY = null;
        this.hasBallTouchedBottom = false;
    }

    reset() {
        this.score = 0;
        this.round = 0;
        this.phase = 'idle';
        this.ballsLaunched = 0;
        this.activeBallCount = 0;
        this.hasBallTouchedBottom = false;
        this.firstBallBottomX = null;
        this.firstBallBottomY = null;
    }

    startRound() {
        this.round++;
        this.phase = 'launching';
        this.ballsLaunched = 0;
        this.activeBallCount = 0;
        this.hasBallTouchedBottom = false;
        this.firstBallBottomX = null;
        this.firstBallBottomY = null;
    }

    addScore(points) {
        this.score += points;
        EventBus.emit('score:changed', { score: this.score });
    }

    recordBallLaunched() {
        this.ballsLaunched++;
        this.activeBallCount++;
    }

    recordBallRemoved() {
        this.activeBallCount--;
        if (this.activeBallCount < 0) this.activeBallCount = 0;
        EventBus.emit('ball:removed', { active: this.activeBallCount });
    }

    recordBallTouchedBottom(x, y) {
        if (!this.hasBallTouchedBottom) {
            this.hasBallTouchedBottom = true;
            this.firstBallBottomX = x;
            this.firstBallBottomY = y;
            EventBus.emit('ball:hit-bottom', { x, y });
        }
    }

    isRoundFinished() {
        return this.phase === 'launching'
            && this.ballsLaunched >= BALL_COUNT
            && this.activeBallCount === 0;
    }

    finishRound() {
        this.phase = 'idle';
    }

    toGameOver() {
        this.phase = 'over';
    }
}

export default GameState;