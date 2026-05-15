import EventBus from '../core/EventBus.js';
import { GRID_COLS, GRID_ROWS, BRICK_MIN_HEALTH, BRICK_MAX_HEALTH } from '../core/constants.js';
import { generateRow } from '../service/BrickSpawnService.js';

class BrickStore {
    constructor() {
        this._bricks = new Map();
    }

    getAll() {
        return [...this._bricks.values()];
    }

    getBricksArray() {
        return [...this._bricks.values()];
    }

    getCount() {
        return this._bricks.size;
    }

    add(id, col, row, health) {
        this._bricks.set(id, { id, col, row, health, lastHitTime: 0 });
        EventBus.emit('brick:added', { id, col, row, health });
    }

    damage(id, hitTime) {
        const brick = this._bricks.get(id);
        if (!brick || brick.health <= 0) return false;

        if (hitTime - brick.lastHitTime < 50) return false;
        brick.lastHitTime = hitTime;

        brick.health--;
        EventBus.emit('brick:damaged', { id, health: brick.health });

        if (brick.health <= 0) {
            this._bricks.delete(id);
            EventBus.emit('brick:destroyed', { id, col: brick.col, row: brick.row });
            return true;
        }
        return false;
    }

    moveAllDown() {
        const moved = [];
        const reachedBottom = [];
        const toDelete = [];

        for (const brick of this._bricks.values()) {
            brick.row++;
            moved.push({ id: brick.id, row: brick.row, col: brick.col });
            if (brick.row >= GRID_ROWS - 1) {
                reachedBottom.push({ id: brick.id });
                toDelete.push(brick.id);
            }
        }

        EventBus.emit('bricks:moved', { moved });

        if (reachedBottom.length > 0) {
            for (const id of toDelete) {
                this._bricks.delete(id);
                EventBus.emit('brick:destroyed', { id, col: -1, row: -1 });
            }
            EventBus.emit('game:over', { reason: 'bricks_reached_bottom' });
        }
    }

    spawnRow(row = 0) {
        const rowData = generateRow();
        const added = [];

        for (const data of rowData) {
            const id = 'brick_' + data.col + '_' + row + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
            this.add(id, data.col, row, data.health);
            added.push({ id, col: data.col, row, health: data.health });
        }
        return added;
    }

    get(id) {
        return this._bricks.get(id) || null;
    }

    clear() {
        this._bricks.clear();
    }
}

export default BrickStore;