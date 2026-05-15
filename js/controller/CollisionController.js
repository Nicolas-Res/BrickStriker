import EventBus from '../core/EventBus.js';
import { BALL_RADIUS } from '../core/constants.js';
import { getBounceDirection, clampInBounds } from '../service/CollisionService.js';

class CollisionController {
    constructor(scene, gameState, brickStore, gridBounds) {
        this.scene = scene;
        this.gameState = gameState;
        this.brickStore = brickStore;
        this.gridBounds = gridBounds;
        this._ballView = null;
    }

    setBallView(ballView) { this._ballView = ballView; }

    bindWallCollision(ball, walls, gridBounds) {
        this.scene.physics.add.collider(ball, walls, (ball, wall) => {
            const now = this.scene.time.now;
            if (now - ball.lastBounceTime < 30) return;
            ball.lastBounceTime = now;
            ball.justHitWall = true;
            setTimeout(() => { ball.justHitWall = false; }, 50);

            const bounce = getBounceDirection(ball.getBounds(), wall.getBounds());
            if (bounce.flipX) ball.body.velocity.x *= -1;
            if (bounce.flipY) ball.body.velocity.y *= -1;

            const r = BALL_RADIUS;
            const c = clampInBounds(ball.x, ball.y,
                gridBounds.ox, gridBounds.ox + gridBounds.gridW,
                gridBounds.oy, gridBounds.oy + gridBounds.gridH, r);
            ball.x = c.x;
            ball.y = c.y;
        });
    }

    bindBottomCollision(ball, bottomWall) {
        this.scene.physics.add.collider(ball, bottomWall, () => {
            this.gameState.recordBallTouchedBottom(ball.x, ball.y);

            const tx = this.gameState.firstBallBottomX || ball.x;
            const ty = this.gameState.firstBallBottomY || ball.y;

            if (this._ballView) {
                this._ballView.animateToTarget(ball, tx, ty);
            }
        });
    }

    bindBrickCollision(ball, brickSprites, gridBounds) {
        this.scene.physics.add.collider(ball, brickSprites, (ball, brickSprite) => {
            const now = this.scene.time.now;
            const brickId = brickSprite.getData('brickId');
            const brickData = this.brickStore.get(brickId);
            if (!brickData || brickData.health <= 0) return;

            if (now - brickData.lastHitTime < 50) return;

            if (!ball.justHitWall) {
                let brickBounds;
                if (brickSprite.body && brickSprite.body.width) {
                    brickBounds = new Phaser.Geom.Rectangle(
                        brickSprite.x - brickSprite.body.width / 2,
                        brickSprite.y - brickSprite.body.height / 2,
                        brickSprite.body.width, brickSprite.body.height
                    );
                } else {
                    brickBounds = brickSprite.getBounds();
                }
                const bounce = getBounceDirection(ball.getBounds(), brickBounds);
                if (bounce.flipX) ball.body.velocity.x *= -1;
                if (bounce.flipY) ball.body.velocity.y *= -1;
            }

            const r = BALL_RADIUS;
            const c = clampInBounds(ball.x, ball.y,
                gridBounds.ox, gridBounds.ox + gridBounds.gridW,
                gridBounds.oy, gridBounds.oy + gridBounds.gridH, r);
            ball.x = c.x;
            ball.y = c.y;

            EventBus.emit('ball:hit-brick', {
                ballX: ball.x, ballY: ball.y,
                brickId: brickId, brickSprite: brickSprite
            });

            const destroyed = this.brickStore.damage(brickId, now);
            if (destroyed) {
                this.gameState.addScore(1);
            }
        });
    }
}

export default CollisionController;