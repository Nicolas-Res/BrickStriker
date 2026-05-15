import EventBus from '../core/EventBus.js';
import { GRID_COLS, GRID_ROWS, CELL_SIZE, SLIDER_WIDTH, SLIDER_HEIGHT, SLIDER_HANDLE_RADIUS, SLIDER_COLOR, HANDLE_COLOR, ANGLE_LINE_COLOR } from '../core/constants.js';
import { simulate } from '../service/TrajectoryService.js';

class LaunchUIView {
    constructor(scene, launcherModel, gridOffsetX, gridOffsetY) {
        this.scene = scene;
        this.model = launcherModel;
        this.gridOX = gridOffsetX;
        this.gridOY = gridOffsetY;

        const gridW = GRID_COLS * CELL_SIZE;
        this.model.setPosition(gridOffsetX + gridW / 2, gridOffsetY + GRID_ROWS * CELL_SIZE - 8);
        this.model.resetAngle();

        this._createUI();
        this._bindEvents();
    }

    _createUI() {
        this.launcherBase = this.scene.add.sprite(this.model.x, this.model.y, 'ball');
        this.launcherBase.setScale(0.8);

        this.angleLine = this.scene.add.graphics();

        this.ghostBall = this.scene.add.sprite(0, 0, 'ball');
        this.ghostBall.setAlpha(0.4).setScale(0.8).setVisible(false);

        this.ghostBall2 = this.scene.add.sprite(0, 0, 'ball');
        this.ghostBall2.setAlpha(0.4).setScale(0.8).setVisible(false);

        const sliderY = this.model.y + 50;
        this.sliderTrack = this.scene.add.rectangle(
            this.model.x, sliderY, SLIDER_WIDTH, SLIDER_HEIGHT, SLIDER_COLOR
        ).setOrigin(0.5);

        this.sliderHandle = this.scene.add.circle(
            this.model.x, sliderY, SLIDER_HANDLE_RADIUS, HANDLE_COLOR
        );
        this.sliderHandle.setInteractive({ draggable: true });
        this.scene.input.setDraggable(this.sliderHandle);

        this.sliderMinX = this.model.x - SLIDER_WIDTH / 2 + SLIDER_HANDLE_RADIUS;
        this.sliderMaxX = this.model.x + SLIDER_WIDTH / 2 - SLIDER_HANDLE_RADIUS;

        this.sliderHandle.on('drag', (_pointer, dragX, _dragY) => {
            this._onDrag(dragX);
        });
    }

    _bindEvents() {
        EventBus.on('round:start', this._onRoundStart, this);
        EventBus.on('round:end', this._onRoundEnd, this);
        EventBus.on('launcher:hide', this._onHide, this);
        EventBus.on('ball:hit-bottom', this._onBallHitBottom, this);
    }

    _onDrag(dragX) {
        dragX = Math.max(this.sliderMinX, Math.min(this.sliderMaxX, dragX));
        this.sliderHandle.x = dragX;
        const ratio = (dragX - this.sliderMinX) / (this.sliderMaxX - this.sliderMinX);
        this.model.setAngleFromRatio(ratio);
        this._updateTrajectory();
    }

    updateTrajectory() { this._updateTrajectory(); }

    _updateTrajectory() {
        this.angleLine.clear();
        this.ghostBall.setVisible(false);
        this.ghostBall2.setVisible(false);

        if (!this.model.isDragging) return;

        const walls = this.scene.wallView ? this.scene.wallView.getWalls() : [];
        const bricks = this.scene.brickView ? this.scene.brickView.getPhaserGroup() : [];

        const result = simulate(this.model.x, this.model.y, this.model.angle, walls, bricks);

        if (result.segments.length > 0) {
            const s0 = result.segments[0];
            this._drawDashedLine(s0.start.x, s0.start.y, result.ghostBalls[0].x, result.ghostBalls[0].y);
            this.ghostBall.setPosition(result.ghostBalls[0].x, result.ghostBalls[0].y);
            this.ghostBall.setVisible(true);
        }

        if (result.segments.length > 1) {
            const g0 = result.ghostBalls[0];
            const g1 = result.ghostBalls[1];
            this._drawDashedLine(g0.x, g0.y, g1.x, g1.y);
            this.ghostBall2.setPosition(g1.x, g1.y);
            this.ghostBall2.setVisible(true);
        }
    }

    _drawDashedLine(x1, y1, x2, y2) {
        const dashLen = 10, gapLen = 5;
        const dx = x2 - x1, dy = y2 - y1;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist === 0) return;

        const ux = dx / dist, uy = dy / dist;
        let drawn = 0, cx = x1, cy = y1;

        while (drawn < dist) {
            const de = Math.min(drawn + dashLen, dist);
            this.angleLine.lineStyle(2, ANGLE_LINE_COLOR, 0.6);
            this.angleLine.beginPath();
            this.angleLine.moveTo(cx, cy);
            cx = x1 + ux * de;
            cy = y1 + uy * de;
            this.angleLine.lineTo(cx, cy);
            this.angleLine.strokePath();
            drawn = de + gapLen;
            cx = x1 + ux * Math.min(drawn, dist);
            cy = y1 + uy * Math.min(drawn, dist);
        }
    }

    _onRoundStart() {
        this.launcherBase.visible = false;
        this.sliderHandle.visible = false;
        this.sliderTrack.visible = false;
        this.angleLine.clear();
        this.ghostBall.setVisible(false);
        this.ghostBall2.setVisible(false);
    }

    _onRoundEnd() {
        this.model.resetAngle();
        this.launcherBase.visible = true;
        this.sliderHandle.visible = true;
        this.sliderTrack.visible = true;
        this.sliderHandle.x = (this.sliderMinX + this.sliderMaxX) / 2;
    }

    _onHide() {
        this.launcherBase.visible = false;
    }

    _onBallHitBottom({ x, y }) {
        this.model.setPosition(x, y);
        this.launcherBase.x = x;
        this.launcherBase.visible = true;
    }

    destroy() {
        EventBus.off('round:start', this._onRoundStart, this);
        EventBus.off('round:end', this._onRoundEnd, this);
        EventBus.off('launcher:hide', this._onHide, this);
        EventBus.off('ball:hit-bottom', this._onBallHitBottom, this);
    }
}

export default LaunchUIView;