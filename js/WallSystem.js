class WallSystem {
    constructor(scene) {
        this.scene = scene;
        this.walls = [];
        this.bottomWall = null;
    }
    
    create(gridOffsetX, gridOffsetY, gridWidth, gridHeight) {
        this.createBorders(gridOffsetX, gridOffsetY, gridWidth, gridHeight);
        this.createWalls(gridOffsetX, gridOffsetY, gridWidth, gridHeight);
    }
    
    createBorders(gridOffsetX, gridOffsetY, gridWidth, gridHeight) {
        const gridBorder = this.scene.add.graphics();
        gridBorder.lineStyle(2, GRID_BORDER_COLOR, 0.8);
        gridBorder.strokeRect(gridOffsetX, gridOffsetY, gridWidth, gridHeight);
        
        for (let i = 0; i <= GRID_COLS; i++) {
            const x = gridOffsetX + i * CELL_SIZE;
            gridBorder.lineStyle(1, GRID_BORDER_COLOR, 0.4);
            gridBorder.beginPath();
            gridBorder.moveTo(x, gridOffsetY);
            gridBorder.lineTo(x, gridOffsetY + gridHeight);
            gridBorder.strokePath();
        }
        
        for (let i = 0; i <= GRID_ROWS; i++) {
            const y = gridOffsetY + i * CELL_SIZE;
            gridBorder.lineStyle(1, GRID_BORDER_COLOR, 0.4);
            gridBorder.beginPath();
            gridBorder.moveTo(gridOffsetX, y);
            gridBorder.lineTo(gridOffsetX + gridWidth, y);
            gridBorder.strokePath();
        }
    }
    
    createWalls(gridOffsetX, gridOffsetY, gridWidth, gridHeight) {
        const leftWall = this.scene.add.rectangle(
            gridOffsetX - WALL_THICKNESS / 2,
            gridOffsetY + gridHeight / 2,
            WALL_THICKNESS,
            gridHeight,
            WALL_COLOR
        );
        this.scene.physics.add.existing(leftWall);
        leftWall.body.setImmovable(true);
        leftWall.body.setBounce(1, 1);
        
        const rightWall = this.scene.add.rectangle(
            gridOffsetX + gridWidth + WALL_THICKNESS / 2,
            gridOffsetY + gridHeight / 2,
            WALL_THICKNESS,
            gridHeight,
            WALL_COLOR
        );
        this.scene.physics.add.existing(rightWall);
        rightWall.body.setImmovable(true);
        rightWall.body.setBounce(1, 1);
        
        const topWall = this.scene.add.rectangle(
            gridOffsetX + gridWidth / 2,
            gridOffsetY - WALL_THICKNESS / 2,
            gridWidth + WALL_THICKNESS * 2,
            WALL_THICKNESS,
            WALL_COLOR
        );
        this.scene.physics.add.existing(topWall);
        topWall.body.setImmovable(true);
        topWall.body.setBounce(1, 1);
        
        const bottomWall = this.scene.add.rectangle(
            gridOffsetX + gridWidth / 2,
            gridOffsetY + gridHeight + WALL_THICKNESS / 2,
            gridWidth + WALL_THICKNESS * 2,
            WALL_THICKNESS,
            BOTTOM_WALL_COLOR
        );
        this.scene.physics.add.existing(bottomWall, true);
        
        this.walls = [leftWall, rightWall, topWall];
        this.bottomWall = bottomWall;
    }
    
    getWalls() {
        return this.walls;
    }
    
    getBottomWall() {
        return this.bottomWall;
    }
}
