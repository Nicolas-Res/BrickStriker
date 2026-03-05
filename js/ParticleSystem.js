class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.emitters = {};
        this.createParticleEmitters();
    }

    createParticleEmitters() {
        const brickColors = {
            'brick_red': 0xf23737,
            'brick_purple': 0x835995,
            'brick_blue': 0x4abff0,
            'brick_green': 0x9fce31,
            'brick_yellow': 0xffcc00
        };

        for (const [textureKey, color] of Object.entries(brickColors)) {
            const emitter = this.scene.add.particles(0, 0, 'particle_burst', {
                speed: { min: 50, max: 150 },
                angle: { min: 0, max: 360 },
                scale: { start: 0.8, end: 0 },
                alpha: { start: 1, end: 0 },
                tint: color,
                lifespan: 400,
                gravityY: 0,
                quantity: 15,
                emitting: false,
                blendMode: 'ADD'
            });
            emitter.setDepth(15);
            this.emitters[textureKey] = emitter;
        }

        const defaultEmitter = this.scene.add.particles(0, 0, 'particle_burst', {
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.8, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: 0xffff00,
            lifespan: 400,
            gravityY: 0,
            quantity: 15,
            emitting: false,
            blendMode: 'ADD'
        });
        defaultEmitter.setDepth(15);
        this.emitters['default'] = defaultEmitter;
    }

    createBrickHitEffect(x, y, textureKey, brickScale = 1) {
        const emitter = this.emitters[textureKey] || this.emitters['default'];
        emitter.explode(15, x, y, {
            scale: { start: brickScale * 0.8, end: 0 }
        });
    }
}
