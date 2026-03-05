class BallSystem {
    constructor(scene) {
        this.scene = scene;
        this.activeBalls = [];
        this.ballsLaunchedThisRound = 0;
        this.score = 0;
        this.firstBallX = null;
        this.firstBallY = null;
        this.hasBallTouchedBottom = false;
    }
    
    addScore(points) {
        this.score += points;
        if (this.scene.scoreText) {
            this.scene.scoreText.setText('得分: ' + this.score);
        }
    }
    
    getScore() {
        return this.score;
    }
    
    resetScore() {
        this.score = 0;
        if (this.scene.scoreText) {
            this.scene.scoreText.setText('得分: ' + this.score);
        }
    }
    
    launchBall(launcherX, launcherY, launchAngle, walls, bottomWall, bricks) {
        if (this.ballsLaunchedThisRound >= BALL_COUNT) return;
        
        this.ballsLaunchedThisRound++;
        
        const ball = this.scene.add.sprite(launcherX, launcherY, 'ball');
        ball.setScale(0.8);
        this.scene.physics.add.existing(ball, false);
        ball.body.setCircle(8.8, 0, 0);
        
        const speed = LAUNCHER_SPEED;
        const angleRad = launchAngle * Math.PI / 180;
        ball.body.setVelocity(
            Math.cos(angleRad) * speed,
            Math.sin(angleRad) * speed
        );
        
        ball.body.setBounce(1, 1);
        ball.body.setFriction(0, 0);
        ball.body.setDrag(0, 0);
        
        ball.lastBounceTime = 0;
        
        this.activeBalls.push(ball);
        
        this.scene.physics.add.collider(ball, walls, (ball, wall) => {
            const currentTime = this.scene.time.now;
            if (currentTime - ball.lastBounceTime < 50) return;
            ball.lastBounceTime = currentTime;
            
            const ballBounds = ball.getBounds();
            const wallBounds = wall.getBounds();
            
            const ballCenterX = ballBounds.centerX;
            const ballCenterY = ballBounds.centerY;
            const wallCenterX = wallBounds.centerX;
            const wallCenterY = wallBounds.centerY;
            
            const overlapX = Math.abs(ballCenterX - wallCenterX);
            const overlapY = Math.abs(ballCenterY - wallCenterY);
            
            const halfBallWidth = ballBounds.width / 2;
            const halfBallHeight = ballBounds.height / 2;
            const halfWallWidth = wallBounds.width / 2;
            const halfWallHeight = wallBounds.height / 2;
            
            const overlapXAmount = halfBallWidth + halfWallWidth - overlapX;
            const overlapYAmount = halfBallHeight + halfWallHeight - overlapY;
            
            if (overlapXAmount < overlapYAmount) {
                ball.body.velocity.x *= -1;
            } else {
                ball.body.velocity.y *= -1;
            }
        });
        
        this.scene.physics.add.collider(ball, bottomWall, (ball) => {
            if (!this.hasBallTouchedBottom) {
                this.hasBallTouchedBottom = true;
                this.firstBallX = ball.x;
                this.firstBallY = ball.y;
                if (this.scene.launcherSystem) {
                    this.scene.launcherSystem.setLauncherPosition(this.firstBallX, this.firstBallY);
                    this.scene.launcherSystem.showLauncherBase();
                }
            }
            
            if (this.firstBallX !== null && this.firstBallY !== null) {
                ball.body.enable = false;
                this.scene.tweens.add({
                    targets: ball,
                    x: this.firstBallX,
                    y: this.firstBallY,
                    alpha: 0,
                    scale: 0.3,
                    duration: 300,
                    ease: 'Power2',
                    onComplete: () => {
                        this.removeBall(ball);
                    }
                });
            } else {
                this.removeBall(ball);
            }
        });
        
        this.scene.physics.add.collider(ball, bricks, (ball, brick) => {
            const currentTime = this.scene.time.now;
            const lastHitTime = brick.getData('lastHitTime') || 0;
            if (currentTime - lastHitTime < 50) return;
            brick.setData('lastHitTime', currentTime);
            
            if (this.scene.particleSystem) {
                const currentTexture = brick.texture.key;
                const brickScale = brick.scale;
                this.scene.particleSystem.createBrickHitEffect(brick.x, brick.y, currentTexture, brickScale);
            }
            
            const ballBounds = ball.getBounds();
            let brickBounds;
            
            if (brick.body && brick.body.width && brick.body.height) {
                brickBounds = new Phaser.Geom.Rectangle(
                    brick.x - brick.body.width / 2,
                    brick.y - brick.body.height / 2,
                    brick.body.width,
                    brick.body.height
                );
            } else {
                brickBounds = brick.getBounds();
            }
            
            const ballCenterX = ballBounds.centerX;
            const ballCenterY = ballBounds.centerY;
            const brickCenterX = brickBounds.centerX;
            const brickCenterY = brickBounds.centerY;
            
            const overlapX = Math.abs(ballCenterX - brickCenterX);
            const overlapY = Math.abs(ballCenterY - brickCenterY);
            
            const halfBallWidth = ballBounds.width / 2;
            const halfBallHeight = ballBounds.height / 2;
            const halfBrickWidth = brickBounds.width / 2;
            const halfBrickHeight = brickBounds.height / 2;
            
            const overlapXAmount = halfBallWidth + halfBrickWidth - overlapX;
            const overlapYAmount = halfBallHeight + halfBrickHeight - overlapY;
            
            if (overlapXAmount < overlapYAmount) {
                ball.body.velocity.x *= -1;
            } else {
                ball.body.velocity.y *= -1;
            }
            
            const health = brick.getData('health');
            if (health > 0) {
                const newHealth = health - 1;
                brick.setData('health', newHealth);
                
                if (newHealth > 0) {
                    let textureKey;
                    if (newHealth <= 10) {
                        textureKey = 'brick_blue';
                    } else if (newHealth <= 20) {
                        textureKey = 'brick_green';
                    } else if (newHealth <= 30) {
                        textureKey = 'brick_yellow';
                    } else if (newHealth <= 40) {
                        textureKey = 'brick_red';
                    } else {
                        textureKey = 'brick_purple';
                    }
                    brick.setTexture(textureKey);
                    
                    const text = brick.getData('text');
                    if (text) {
                        text.setText(newHealth.toString());
                        const textColors = this.scene.brickSystem.textColors;
                        text.setColor(textColors[textureKey] || '#000000');
                    }
                } else {
                    this.scene.time.delayedCall(50, () => {
                        const brickSystem = this.scene.brickSystem;
                        if (brickSystem.removeBrick(brick)) {
                            this.addScore(1);
                        }
                    });
                }
            }
        });
    }
    
    removeBall(ball) {
        const index = this.activeBalls.indexOf(ball);
        if (index > -1) {
            this.activeBalls.splice(index, 1);
        }
        ball.destroy();
    }
    
    getBallsLaunchedThisRound() {
        return this.ballsLaunchedThisRound;
    }
    
    getActiveBalls() {
        return this.activeBalls;
    }
    
    startRound() {
        this.ballsLaunchedThisRound = 0;
        this.activeBalls = [];
        this.firstBallX = null;
        this.firstBallY = null;
        this.hasBallTouchedBottom = false;
    }
    
    getLauncherX() {
        return this.firstBallX;
    }
    
    getLauncherY() {
        return this.firstBallY;
    }
    
    getBallsLaunched() {
        return this.ballsLaunchedThisRound;
    }
    
    getActiveBallCount() {
        return this.activeBalls.length;
    }
    
    isAllBallsLaunched() {
        return this.ballsLaunchedThisRound >= BALL_COUNT;
    }
    
    isRoundEnded() {
        return this.isAllBallsLaunched() && this.activeBalls.length === 0;
    }
}
