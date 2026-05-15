import { GRID_COLS, BRICK_MIN_HEALTH, BRICK_MAX_HEALTH } from '../core/constants.js';

function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

export function generateRow(count) {
    const positions = Array.from({ length: GRID_COLS }, (_, i) => i);
    shuffle(positions);

    const maxBricks = (count !== undefined) ? count : randomBetween(0, 4);
    const bricks = [];

    for (let i = 0; i < Math.min(maxBricks, GRID_COLS); i++) {
        bricks.push({
            col: positions[i],
            health: randomBetween(BRICK_MIN_HEALTH, BRICK_MAX_HEALTH)
        });
    }
    return bricks;
}