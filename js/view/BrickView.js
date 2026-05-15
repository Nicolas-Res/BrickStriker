import EventBus from '../core/EventBus.js';
import { CELL_SIZE } from '../core/constants.js';

const TEXTURE_FOR_HEALTH = [
    { max: 10, key: 'brick_blue' },
    { max: 20, key: 'brick_green' },
    { max: 30, key: 'brick_yellow' },
    { max: 40, key: 'brick_red' },
    { max: Infinity, key: 'brick_purple' }
];

const TEXT_COLORS = {
    'brick_red': '#6b1010',
    'brick_purple': '#4a2d5c',
    'brick_blue': '#2a5a8c',
    'brick_green': '#3a5c10',
    'brick_yellow': '#785c00'
};

function textureForHealth(health) {
    for (const t of TEXTURE_FOR_HEALTH) {
        if (health <= t.max) return t.key;
    }
    return 'brick_purple';
}

class BrickView {
    constructor(scene, gridOffsetX, gridOffsetY) {
        this.scene = scene;
        this.gridOX = gridOffsetX;
        this.gridOY = gridOffsetY;
        this._objects = new Map();

        EventBus.on('brick:added', this._onAdded, this);
        EventBus.on('brick:damaged', this._onDamaged, this);
        EventBus.on('brick:destroyed', this._onDestroyed, this);
        EventBus.on('bricks:moved', this._onMoved, this);
    }

    _onAdded({ id, col, row, health }) {
        const x = this.gridOX + col * CELL_SIZE + CELL_SIZE / 2;
        const y = this.gridOY + row * CELL_SIZE + CELL_SIZE / 2;

        const texKey = textureForHealth(health);
        const sprite = this.scene.add.sprite(x, y, texKey);
        sprite.setScale(CELL_SIZE / sprite.width);
        sprite.setDepth(10);

        this.scene.physics.add.existing(sprite);
        sprite.body.setImmovable(true);
        sprite.body.setAllowGravity(false);
        sprite.setData('brickId', id);

        const textColor = TEXT_COLORS[texKey] || '#000000';
        const text = this.scene.add.text(x, y, String(health), {
            fontSize: '24px', fontFamily: 'Arial',
            color: textColor, fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(20);

        this._objects.set(id, { sprite, text });
    }

    _onDamaged({ id, health }) {
        const obj = this._objects.get(id);
        if (!obj) return;
        if (health > 0) {
            const texKey = textureForHealth(health);
            obj.sprite.setTexture(texKey);
            obj.text.setText(String(health));
            obj.text.setColor(TEXT_COLORS[texKey] || '#000000');
        }
    }

    _onDestroyed({ id }) {
        const obj = this._objects.get(id);
        if (!obj) return;
        obj.text.destroy();
        obj.sprite.destroy();
        this._objects.delete(id);
    }

    _onMoved({ moved }) {
        for (const { id, row } of moved) {
            const obj = this._objects.get(id);
            if (!obj) continue;
            const newY = this.gridOY + row * CELL_SIZE + CELL_SIZE / 2;
            obj.sprite.y = newY;
            obj.text.y = newY;
            if (obj.sprite.body) obj.sprite.body.y = newY;
        }
    }

    getPhaserGroup() {
        return [...this._objects.values()].map(o => o.sprite);
    }

    destroy() {
        EventBus.off('brick:added', this._onAdded, this);
        EventBus.off('brick:damaged', this._onDamaged, this);
        EventBus.off('brick:destroyed', this._onDestroyed, this);
        EventBus.off('bricks:moved', this._onMoved, this);
        for (const obj of this._objects.values()) {
            obj.text.destroy();
            obj.sprite.destroy();
        }
        this._objects.clear();
    }
}

export default BrickView;