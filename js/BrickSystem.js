class BrickSystem {
    constructor(scene) {
        this.scene = scene;
        this.bricks = [];
        this.textColors = {
            'brick_red': '#6b1010',
            'brick_purple': '#4a2d5c',
            'brick_blue': '#2a5a8c',
            'brick_green': '#3a5c10',
            'brick_yellow': '#785c00'
        };
    }
    
    create(gridOffsetX, gridOffsetY) {
        this.gridOffsetX = gridOffsetX;
        this.gridOffsetY = gridOffsetY;
        
        for (let row = 0; row < INITIAL_BRICK_ROWS; row++) {
            this.spawnBrickRow(row);
        }
    }
    
    spawnBrickRow(rowOffset) {
        const positions = [];
        for (let col = 0; col < GRID_COLS; col++) {
            positions.push(col);
        }
        Phaser.Utils.Array.Shuffle(positions);
        
        const maxBricks = Phaser.Math.Between(0, 4);
        for (let i = 0; i < maxBricks; i++) {
            const col = positions[i];
            const health = Phaser.Math.Between(BRICK_MIN_HEALTH, BRICK_MAX_HEALTH);
            this.createBrick(col, rowOffset, health);
        }
    }
    
    createBrick(col, row, health) {
        const x = this.gridOffsetX + col * CELL_SIZE + CELL_SIZE / 2;
        const y = this.gridOffsetY + row * CELL_SIZE + CELL_SIZE / 2;
        
        let textureKey;
        if (health <= 10) {
            textureKey = 'brick_blue';
        } else if (health <= 20) {
            textureKey = 'brick_green';
        } else if (health <= 30) {
            textureKey = 'brick_yellow';
        } else if (health <= 40) {
            textureKey = 'brick_red';
        } else {
            textureKey = 'brick_purple';
        }
        
        const brick = this.scene.add.sprite(x, y, textureKey);
        brick.setScale(CELL_SIZE / brick.width);
        brick.setDepth(10);
        
        const textColor = this.textColors[textureKey] || '#000000';
        
        const text = this.scene.add.text(x, y, health.toString(), {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: textColor,
            fontStyle: 'bold'
        }).setOrigin(0.5).setDepth(20);
        
        this.scene.physics.add.existing(brick);
        brick.body.setImmovable(true);
        brick.body.setAllowGravity(false);
        
        brick.setData('health', health);
        brick.setData('col', col);
        brick.setData('row', row);
        brick.setData('text', text);
        brick.setData('lastHitTime', 0);
        
        this.bricks.push(brick);
        return brick;
    }
    
    moveBricksDown() {
        for (let brick of this.bricks) {
            const row = brick.getData('row');
            brick.setData('row', row + 1);
            brick.y += CELL_SIZE;
            
            if (brick.body) {
                brick.body.y = brick.y;
            }
            
            const text = brick.getData('text');
            if (text) {
                text.y = brick.y;
            }
        }
        
        this.spawnBrickRow(0);
    }
    
    getBricks() {
        return this.bricks;
    }
    
    checkBricksAtLastRow() {
        const lastRow = GRID_ROWS - 1;
        for (let brick of this.bricks) {
            if (brick.getData('row') >= lastRow) {
                return true;
            }
        }
        return false;
    }
    
    removeBrick(brick) {
        const index = this.bricks.indexOf(brick);
        if (index > -1) {
            this.bricks.splice(index, 1);
        }
        const text = brick.getData('text');
        if (text) {
            text.destroy();
        }
        brick.destroy();
        return true;
    }
}
