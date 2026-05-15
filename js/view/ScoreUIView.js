import EventBus from '../core/EventBus.js';

class ScoreUIView {
    constructor(scene, gridOffsetX, gridOffsetY) {
        this.scene = scene;

        const scoreTextX = scene.scale.width / 2;
        const scoreTextY = gridOffsetY / 2;

        this.scoreText = scene.add.text(scoreTextX, scoreTextY, '得分: 0', {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#ffcc00',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        EventBus.on('score:changed', this._onScoreChanged, this);
    }

    _onScoreChanged({ score }) {
        this.scoreText.setText('得分: ' + score);
    }

    destroy() {
        EventBus.off('score:changed', this._onScoreChanged, this);
    }
}

export default ScoreUIView;