import { LAUNCH_ANGLE_MIN, LAUNCH_ANGLE_MAX } from '../core/constants.js';

class LauncherModel {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.angle = -90;
        this.isDragging = false;
        this.visible = true;
    }

    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }

    setAngleFromRatio(ratio) {
        this.angle = LAUNCH_ANGLE_MIN + ratio * (LAUNCH_ANGLE_MAX - LAUNCH_ANGLE_MIN);
    }

    resetAngle() {
        this.angle = -90;
    }

    show() { this.visible = true; }
    hide() { this.visible = false; }
}

export default LauncherModel;