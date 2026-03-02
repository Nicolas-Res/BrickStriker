class LauncherSystem {
    constructor(scene) {
        this.scene = scene;
        this.launcherX = 0;
        this.launcherY = 0;
        this.launchAngle = -90;
        this.isDragging = false;
    }
    
    create(gridOffsetX, gridOffsetY) {
        const gridWidth = GRID_COLS * CELL_SIZE;
        
        this.launcherX = gridOffsetX + gridWidth / 2;
        this.launcherY = gridOffsetY + GRID_ROWS * CELL_SIZE - LAUNCHER_RADIUS;
        this.launchAngle = -90;
        
        this.createLauncher();
        this.createSlider();
    }
    
    createLauncher() {
        this.launcherBase = this.scene.add.circle(this.launcherX, this.launcherY, LAUNCHER_RADIUS, 0x0a0a1a);
        this.launcherBase.setStrokeStyle(3, HANDLE_COLOR);
        
        this.angleLine = this.scene.add.graphics();
        this.updateAngleLine();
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
        this.angleLine.lineStyle(2, ANGLE_LINE_COLOR, 0.5);
        this.angleLine.beginPath();
        this.angleLine.moveTo(this.launcherX, this.launcherY);
        const angleRad = this.launchAngle * Math.PI / 180;
        const lineLength = 80;
        this.angleLine.lineTo(
            this.launcherX + Math.cos(angleRad) * lineLength,
            this.launcherY + Math.sin(angleRad) * lineLength
        );
        this.angleLine.strokePath();
    }
    
    onPointerDown(pointer) {
        if (!this.sliderHandle.visible) return;
        
        const dist = Phaser.Math.Distance.Between(
            pointer.x, pointer.y,
            this.sliderHandle.x, this.sliderHandle.y
        );
        
        if (dist < 20) {
            this.isDragging = true;
        }
    }
    
    onPointerUp(pointer) {
        if (this.isDragging) {
            this.scene.startRound();
        }
        this.isDragging = false;
    }
    
    onPointerMove(pointer) {
        if (this.isDragging) {
            this.handleDrag(pointer.x);
        }
    }
    
    startRound() {
        this.sliderTrack.setVisible(false);
        this.sliderHandle.setVisible(false);
    }
    
    endRound() {
        this.sliderTrack.setVisible(true);
        this.sliderHandle.setVisible(true);
        this.sliderHandle.x = this.launcherX;
        this.launchAngle = -90;
        this.updateAngleLine();
    }
    
    isSliderVisible() {
        return this.sliderHandle.visible;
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
