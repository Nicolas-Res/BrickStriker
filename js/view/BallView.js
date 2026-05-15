import EventBus from '../core/EventBus.js';
import { LAUNCHER_SPEED } from '../core/constants.js';

class BallView {
    constructor(scene) {
        this.scene = scene;
        this.activeBalls = [];
    }

    launch(launchX, launchY, angleDeg) {
        const ball = this.scene.add.sprite(launchX, launchY, 'ball');
        ball.setScale(0.8);
        this.scene.physics.add.existing(ball, false);
        ball.body.setCircle(8.8, 0, 0);

        const angleRad = angleDeg * Math.PI / 180;
        ball.body.setVelocity(
            Math.cos(angleRad) * LAUNCHER_SPEED,
            Math.sin(angleRad) * LAUNCHER_SPEED
        );
        ball.body.setBounce(1, 1);
        ball.body.setFriction(0, 0);
        ball.body.setDrag(0, 0);
        ball.lastBounceTime = 0;
        ball.justHitWall = false;

        this.activeBalls.push(ball);
        return ball;
    }

    animateToTarget(ball, targetX, targetY) {
        ball.body.enable = false;
        this.scene.tweens.add({
            targets: ball,
            x: targetX, y: targetY,
            alpha: 0, scale: 0.3,
            duration: 300, ease: 'Power2',
            onComplete: () => this.remove(ball)
        });
    }

    remove(ball) {
        const idx = this.activeBalls.indexOf(ball);
        if (idx > -1) this.activeBalls.splice(idx, 1);
        ball.destroy();
        EventBus.emit('ball:removed-render', { active: this.activeBalls.length });
    }

    getActiveCount() { return this.activeBalls.length; }
    getPhaserGroup() { return this.activeBalls; }

    destroy() {
        for (const b of this.activeBalls) b.destroy();
        this.activeBalls = [];
    }
}

export default BallView;