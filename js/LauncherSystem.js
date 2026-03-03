class LauncherSystem {
    constructor(scene) {
        this.scene = scene;
        this.launcherX = 0;
        this.launcherY = 0;
        this.launchAngle = -90;
        this.isDragging = false;
        this.walls = null;
        this.bottomWall = null;
        this.bricks = null;
    }
    
    create(gridOffsetX, gridOffsetY, walls, bottomWall, bricks) {
        const gridWidth = GRID_COLS * CELL_SIZE;
        
        this.launcherX = gridOffsetX + gridWidth / 2;
        this.launcherY = gridOffsetY + GRID_ROWS * CELL_SIZE - 8;
        this.launchAngle = -90;
        
        this.walls = walls;
        this.bottomWall = bottomWall;
        this.bricks = bricks;
        
        this.createLauncher();
        this.createSlider();
    }
    
    createLauncher() {
        this.launcherBase = this.scene.add.sprite(this.launcherX, this.launcherY, 'ball');
        this.launcherBase.setScale(0.8);
        
        this.angleLine = this.scene.add.graphics();
        this.ghostBall = this.scene.add.sprite(0, 0, 'ball');
        this.ghostBall.setAlpha(0.4);
        this.ghostBall.setScale(0.8);
        this.ghostBall.setVisible(false);
        
        this.ghostBall2 = this.scene.add.sprite(0, 0, 'ball');
        this.ghostBall2.setAlpha(0.4);
        this.ghostBall2.setScale(0.8);
        this.ghostBall2.setVisible(false);
    }
    
    createSlider() {
        const sliderY = this.launcherY + 50;
        
        this.sliderTrack = this.scene.add.rectangle(this.launcherX, sliderY, SLIDER_WIDTH, SLIDER_HEIGHT, SLIDER_COLOR);
        this.sliderTrack.setOrigin(0.5);
        
        this.sliderHandle = this.scene.add.circle(this.launcherX, sliderY, SLIDER_HANDLE_RADIUS, HANDLE_COLOR);
        this.sliderHandle.setInteractive({ draggable: true });
        this.scene.input.setDraggable(this.sliderHandle);
        
        this.sliderMinX = this.launcherX - SLIDER_WIDTH / 2 + SLIDER_HANDLE_RADIUS;
        this.sliderMaxX = this.launcherX + SLIDER_WIDTH / 2 - SLIDER_HANDLE_RADIUS;
        
        this.sliderHandle.on('drag', (pointer, dragX, dragY) => {
            this.handleDrag(dragX);
        });
    }
    
    handleDrag(dragX) {
        dragX = Phaser.Math.Clamp(dragX, this.sliderMinX, this.sliderMaxX);
        this.sliderHandle.x = dragX;
        
        const ratio = (dragX - this.sliderMinX) / (this.sliderMaxX - this.sliderMinX);
        this.launchAngle = LAUNCH_ANGLE_MIN + ratio * (LAUNCH_ANGLE_MAX - LAUNCH_ANGLE_MIN);
        
        this.updateAngleLine();
    }
    
    updateAngleLine() {
        this.angleLine.clear();
        this.ghostBall.setVisible(false);
        this.ghostBall2.setVisible(false);
        
        if (!this.isDragging) return;
        
        const angleRad = this.launchAngle * Math.PI / 180;
        let dirX = Math.cos(angleRad);
        let dirY = Math.sin(angleRad);
        
        let endX = this.launcherX;
        let endY = this.launcherY;
        let hitWall = null;
        let hitBrick = false;
        let hitBrickSide = null;
        const maxDist = 2000;
        
        for (let d = 0; d < maxDist; d ++) {
            const checkX = this.launcherX + dirX * d;
            const checkY = this.launcherY + dirY * d;
            
            let hit = false;
            
            if (this.walls) {
                for (const wall of this.walls) {
                    const bounds = wall.getBounds();
                    if (checkX >= bounds.left && checkX <= bounds.right &&
                        checkY >= bounds.top && checkY <= bounds.bottom) {
                        hit = true;
                        hitWall = wall;
                        break;
                    }
                }
            }
            
            if (!hit && this.bricks) {
                for (const brick of this.bricks) {
                    const bounds = brick.getBounds();
                    if (checkX >= bounds.left && checkX <= bounds.right &&
                        checkY >= bounds.top && checkY <= bounds.bottom) {
                        hit = true;
                        hitBrick = true;
                        
                        const prevX = this.launcherX + dirX * (d - 2);
                        const prevY = this.launcherY + dirY * (d - 2);
                        if (prevX < bounds.left || prevX > bounds.right) {
                            hitBrickSide = 'vertical';
                        } else {
                            hitBrickSide = 'horizontal';
                        }
                        break;
                    }
                }
            }
            
            if (hit) {
                endX = checkX;
                endY = checkY;
                break;
            }
            
            endX = checkX;
            endY = checkY;
        }
        
        let ghostX = endX;
        let ghostY = endY;
        let isVerticalWall = false;
        
        if (hitWall) {
            const bounds = hitWall.getBounds();
            isVerticalWall = bounds.width < bounds.height;
            
            if (isVerticalWall) {
                if (dirX > 0) {
                    ghostX = endX - 8;
                } else {
                    ghostX = endX + 8;
                }
            } else {
                if (dirY > 0) {
                    ghostY = endY - 8;
                } else {
                    ghostY = endY + 8;
                }
            }
        } else if (hitBrick) {
            if (hitBrickSide === 'vertical') {
                if (dirX > 0) {
                    ghostX = endX - 8;
                } else {
                    ghostX = endX + 8;
                }
            } else {
                if (dirY > 0) {
                    ghostY = endY - 8;
                } else {
                    ghostY = endY + 8;
                }
            }
        }
        
        const startOffsetX = dirX * 8;
        const startOffsetY = dirY * 8;
        const startX = this.launcherX + startOffsetX;
        const startY = this.launcherY + startOffsetY;
        this.drawDashedLine(startX, startY, ghostX, ghostY);
        
        this.ghostBall.setPosition(ghostX, ghostY);
        this.ghostBall.setVisible(true);
        
        const hitObject = hitWall || hitBrick;
        
        if (hitObject) {
            let bounceDirX = dirX;
            let bounceDirY = dirY;
            
            if (hitWall && isVerticalWall) {
                bounceDirX = -dirX;
            } else if (hitBrickSide === 'vertical') {
                bounceDirX = -dirX;
            } else {
                bounceDirY = -dirY;
            }
            
            let secondStartX = endX + bounceDirX * 10;
            let secondStartY = endY + bounceDirY * 10;
            let secondEndX = secondStartX;
            let secondEndY = secondStartY;
            let hitWall2 = null;
            let hitBrick2 = false;
            let hitBrickSide2 = null;
            
            for (let d = 0; d < 800; d += 2) {
                const checkX = secondStartX + bounceDirX * d;
                const checkY = secondStartY + bounceDirY * d;
                
                let hit = false;
                
                if (this.walls) {
                    for (const wall of this.walls) {
                        if (wall === hitWall) continue;
                        const wb = wall.getBounds();
                        if (checkX >= wb.left && checkX <= wb.right &&
                            checkY >= wb.top && checkY <= wb.bottom) {
                            hit = true;
                            hitWall2 = wall;
                            break;
                        }
                    }
                }
                
                if (!hit && this.bricks) {
                    for (const brick of this.bricks) {
                        const bb = brick.getBounds();
                        if (checkX >= bb.left && checkX <= bb.right &&
                            checkY >= bb.top && checkY <= bb.bottom) {
                            hit = true;
                            hitBrick2 = true;
                            
                            const prevX = secondStartX + bounceDirX * (d - 2);
                            const prevY = secondStartY + bounceDirY * (d - 2);
                            if (prevX < bb.left || prevX > bb.right) {
                                hitBrickSide2 = 'vertical';
                            } else {
                                hitBrickSide2 = 'horizontal';
                            }
                            break;
                        }
                    }
                }
                
                if (hit) {
                    secondEndX = checkX;
                    secondEndY = checkY;
                    break;
                }
                
                secondEndX = checkX;
                secondEndY = checkY;
            }
            
            let secondGhostX = secondEndX;
            let secondGhostY = secondEndY;
            
            if (hitWall2) {
                const bounds2 = hitWall2.getBounds();
                const isVerticalWall2 = bounds2.width < bounds2.height;
                
                if (isVerticalWall2) {
                    if (bounceDirX > 0) {
                        secondGhostX = secondEndX - 8;
                    } else {
                        secondGhostX = secondEndX + 8;
                    }
                } else {
                    if (bounceDirY > 0) {
                        secondGhostY = secondEndY - 8;
                    } else {
                        secondGhostY = secondEndY + 8;
                    }
                }
            } else if (hitBrick2) {
                if (hitBrickSide2 === 'vertical') {
                    if (bounceDirX > 0) {
                        secondGhostX = secondEndX - 8;
                    } else {
                        secondGhostX = secondEndX + 8;
                    }
                } else {
                    if (bounceDirY > 0) {
                        secondGhostY = secondEndY - 8;
                    } else {
                        secondGhostY = secondEndY + 8;
                    }
                }
            }
            
            this.drawDashedLine(ghostX, ghostY, secondGhostX, secondGhostY);
            
            this.ghostBall2.setPosition(secondGhostX, secondGhostY);
            this.ghostBall2.setVisible(true);
        }
    }
    
    drawDashedLine(x1, y1, x2, y2) {
        const dashLength = 10;
        const gapLength = 5;
        
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist === 0) return;
        
        const unitX = dx / dist;
        const unitY = dy / dist;
        
        let currentX = x1;
        let currentY = y1;
        let drawn = 0;
        
        while (drawn < dist) {
            const dashEnd = Math.min(drawn + dashLength, dist);
            this.angleLine.lineStyle(2, ANGLE_LINE_COLOR, 0.6);
            this.angleLine.beginPath();
            this.angleLine.moveTo(currentX, currentY);
            currentX = x1 + unitX * dashEnd;
            currentY = y1 + unitY * dashEnd;
            this.angleLine.lineTo(currentX, currentY);
            this.angleLine.strokePath();
            
            drawn = dashEnd + gapLength;
            currentX = x1 + unitX * Math.min(drawn, dist);
            currentY = y1 + unitY * Math.min(drawn, dist);
        }
    }
    
    onPointerDown(pointer) {
        if (!this.sliderHandle.visible) return;
        
        const dist = Phaser.Math.Distance.Between(
            pointer.x, pointer.y,
            this.sliderHandle.x, this.sliderHandle.y
        );
        
        if (dist < 20) {
            this.isDragging = true;
            this.updateAngleLine();
        }
    }
    
    onPointerUp(pointer) {
        if (this.isDragging) {
            this.isDragging = false;
            this.scene.startRound();
        }
    }
    
    onPointerMove(pointer) {
        if (this.isDragging) {
            this.handleDrag(pointer.x);
        }
    }
    
    startRound() {
        this.launcherBase.visible = false;
        this.sliderHandle.visible = false;
        this.sliderTrack.visible = false;
        this.angleLine.clear();
        this.ghostBall.setVisible(false);
        this.ghostBall2.setVisible(false);
    }
    
    setLauncherPosition(x, y) {
        this.launcherX = x;
        this.launcherY = y;
        this.launcherBase.x = x;
    }
    
    hideLauncherBase() {
        this.launcherBase.visible = false;
    }
    
    showLauncherBase() {
        this.launcherBase.visible = true;
    }
    
    endRound() {
        this.launchAngle = -90;
        this.launcherBase.visible = true;
        this.sliderHandle.visible = true;
        this.sliderTrack.visible = true;
        
        const middleX = (this.sliderMinX + this.sliderMaxX) / 2;
        this.sliderHandle.x = middleX;
    }
    
    getLauncherX() {
        return this.launcherX;
    }
    
    getLauncherY() {
        return this.launcherY;
    }
    
    getLaunchAngle() {
        return this.launchAngle;
    }
}
