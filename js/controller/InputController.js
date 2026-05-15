import EventBus from '../core/EventBus.js';

class InputController {
    constructor(scene, launcherModel, launchUIView) {
        this.scene = scene;
        this.model = launcherModel;
        this.launchUIView = launchUIView;

        scene.input.on('pointerdown', this._onPointerDown, this);
        scene.input.on('pointerup', this._onPointerUp, this);
        scene.input.on('pointermove', this._onPointerMove, this);
    }

    _onPointerDown(pointer) {
        if (!this.launchUIView.sliderHandle.visible) return;

        const dist = Phaser.Math.Distance.Between(
            pointer.x, pointer.y,
            this.launchUIView.sliderHandle.x, this.launchUIView.sliderHandle.y
        );

        if (dist < 20) {
            this.model.isDragging = true;
            this.launchUIView.updateTrajectory();
        }
    }

    _onPointerUp(_pointer) {
        if (this.model.isDragging) {
            this.model.isDragging = false;
            EventBus.emit('launcher:release', {});
        }
    }

    _onPointerMove(pointer) {
        if (this.model.isDragging) {
            this.launchUIView._onDrag(pointer.x);
        }
    }

    destroy() {
        this.scene.input.off('pointerdown', this._onPointerDown, this);
        this.scene.input.off('pointerup', this._onPointerUp, this);
        this.scene.input.off('pointermove', this._onPointerMove, this);
    }
}

export default InputController;