class BrickSystem {
    constructor(scene) {
        this.scene = scene;
        this.bricks = [];
    }
    
    create(gridOffsetX, gridOffsetY) {
        this.gridOffsetX = gridOffsetX;
        this.gridOffsetY = gridOffsetY;
        
        for (let row = 0; row < INITIAL_BRICK_ROWS; row++) {
            this.spawnBrickRow(row);
        }
    }
    
    spawnBrickRow(rowOffset) {
        for (let col = 0; col < GRID_COLS; col++) {
            if (Math.random() < BRICK_SPAWN_RATE) {
                const health = Phaser.Math.Between(BRICK_MIN_HEALTH, BRICK_MAX_HEALTH);
                this.createBrick(col, rowOffset, health);
            }
        }
    }
    
    createBrick(col, row, health) {
        const x = this.gridOffsetX + col * CELL_SIZE + CELL_SIZE / 2;
        const y = this.gridOffsetY + row * CELL_SIZE + CELL_SIZE / 2;
        
        const colorIndex = (health - 1) % BRICK_COLORS.length;
        const color = BRICK_COLORS[colorIndex];
        
        const bg = this.scene.add.rectangle(x, y, CELL_SIZE - 6, CELL_SIZE - 6, color);
        bg.setStrokeStyle(2, 0xffffff);
        
        const text = this.scene.add.text(x, y, health.toString(), {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        this.scene.physics.add.existing(bg);
        bg.body.setImmovable(true);
        bg.body.setAllowGravity(false);
        
        bg.setData('health', health);
        bg.setData('col', col);
        bg.setData('row', row);
        bg.setData('text', text);
        
        this.bricks.push(bg);
        return bg;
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
    }
}
