import EventBus from '../core/EventBus.js';

const BRICK_TINTS = {
    'brick_red': 0xf23737,
    'brick_purple': 0x835995,
    'brick_blue': 0x4abff0,
    'brick_green': 0x9fce31,
    'brick_yellow': 0xffcc00
};

class ParticleView {
    constructor(scene) {
        this.scene = scene;
        this.emitters = {};

        for (const [texKey, tint] of Object.entries(BRICK_TINTS)) {
            this.emitters[texKey] = this._createEmitter(tint);
        }
        this.emitters['default'] = this._createEmitter(0xffff00);

        EventBus.on('ball:hit-brick', this._onHit, this);
    }

    _createEmitter(tint) {
        const emitter = this.scene.add.particles(0, 0, 'particle_burst', {
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.8, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: tint,
            lifespan: 400,
            gravityY: 0,
            quantity: 15,
            emitting: false,
            blendMode: 'ADD'
        });
        emitter.setDepth(15);
        return emitter;
    }

    _onHit({ ballX, ballY, brickSprite }) {
        const texKey = brickSprite ? brickSprite.texture.key : 'default';
        const emitter = this.emitters[texKey] || this.emitters['default'];
        emitter.explode(15, ballX, ballY, {
            scale: { start: 0.8, end: 0 }
        });
    }

    destroy() {
        EventBus.off('ball:hit-brick', this._onHit, this);
    }
}

export default ParticleView;