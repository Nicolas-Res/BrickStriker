import { GRID_COLS, GRID_ROWS, WALL_THICKNESS, WALL_COLOR, BOTTOM_WALL_COLOR, GRID_BORDER_COLOR } from '../core/constants.js';

class WallView {
    constructor(scene, gridOffsetX, gridOffsetY, gridWidth, gridHeight) {
        this.scene = scene;
        this.walls = [];
        this.bottomWall = null;
        this.gridBounds = { ox: gridOffsetX, oy: gridOffsetY, gridW: gridWidth, gridH: gridHeight };

        this._createBorders(gridOffsetX, gridOffsetY, gridWidth, gridHeight);
        this._createWalls(gridOffsetX, gridOffsetY, gridWidth, gridHeight);
    }

    _createBorders(ox, oy, gw, gh) {
        const gridBorder = this.scene.add.graphics();
        gridBorder.lineStyle(2, GRID_BORDER_COLOR, 0.8);
        gridBorder.strokeRect(ox, oy, gw, gh);

        for (let i = 0; i <= GRID_COLS; i++) {
            const x = ox + i * (gw / GRID_COLS);
            gridBorder.lineStyle(1, GRID_BORDER_COLOR, 0.4);
            gridBorder.beginPath();
            gridBorder.moveTo(x, oy);
            gridBorder.lineTo(x, oy + gh);
            gridBorder.strokePath();
        }

        for (let i = 0; i <= GRID_ROWS; i++) {
            const y = oy + i * (gh / GRID_ROWS);
            gridBorder.lineStyle(1, GRID_BORDER_COLOR, 0.4);
            gridBorder.beginPath();
            gridBorder.moveTo(ox, y);
            gridBorder.lineTo(ox + gw, y);
            gridBorder.strokePath();
        }
    }

    _createWalls(ox, oy, gw, gh) {
        const leftWall = this.scene.add.rectangle(
            ox - WALL_THICKNESS / 2, oy + gh / 2,
            WALL_THICKNESS, gh, WALL_COLOR
        );
        this.scene.physics.add.existing(leftWall);
        leftWall.body.setImmovable(true);
        leftWall.body.setBounce(1, 1);

        const rightWall = this.scene.add.rectangle(
            ox + gw + WALL_THICKNESS / 2, oy + gh / 2,
            WALL_THICKNESS, gh, WALL_COLOR
        );
        this.scene.physics.add.existing(rightWall);
        rightWall.body.setImmovable(true);
        rightWall.body.setBounce(1, 1);

        const topWall = this.scene.add.rectangle(
            ox + gw / 2, oy - WALL_THICKNESS / 2,
            gw + WALL_THICKNESS * 2, WALL_THICKNESS, WALL_COLOR
        );
        this.scene.physics.add.existing(topWall);
        topWall.body.setImmovable(true);
        topWall.body.setBounce(1, 1);

        const bottomWall = this.scene.add.rectangle(
            ox + gw / 2, oy + gh + WALL_THICKNESS / 2,
            gw + WALL_THICKNESS * 2, WALL_THICKNESS, BOTTOM_WALL_COLOR
        );
        this.scene.physics.add.existing(bottomWall, true);

        this.walls = [leftWall, rightWall, topWall];
        this.bottomWall = bottomWall;
    }

    getWalls() { return this.walls; }
    getBottomWall() { return this.bottomWall; }
    getGridBounds() { return this.gridBounds; }
}

export default WallView;