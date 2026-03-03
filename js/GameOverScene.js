class GameOverScene extends Phaser.Scene {
    constructor() {
        super('GameOverScene');
    }
    
    create(data) {
        this.gameType = data.gameType || 'start';
        this.score = data.score || 0;
        
        const width = this.scale.width;
        const height = this.scale.height;
        
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, OVERLAY_COLOR, OVERLAY_ALPHA);
        
        let titleText;
        let buttonText;
        let scoreText = '';
        
        if (this.gameType === 'start') {
            titleText = '砖块打击';
            buttonText = '开始游戏';
        } else if (this.gameType === 'gameover') {
            titleText = '游戏结束';
            buttonText = '再试一次';
            scoreText = '得分: ' + (this.score || 0);
        }
        
        const title = this.add.text(width / 2, height / 2 - 80, titleText, {
            fontSize: TITLE_FONT_SIZE,
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        if (scoreText) {
            this.add.text(width / 2, height / 2 - 20, scoreText, {
                fontSize: '32px',
                fontFamily: 'Arial',
                color: '#ffcc00',
                fontStyle: 'bold'
            }).setOrigin(0.5);
        }
        
        const buttonBg = this.add.rectangle(width / 2, height / 2 + 50, BUTTON_WIDTH, BUTTON_HEIGHT, BUTTON_COLOR)
            .setInteractive({ useHandCursor: true });
        
        const buttonLabel = this.add.text(width / 2, height / 2 + 50, buttonText, {
            fontSize: UI_FONT_SIZE,
            fontFamily: 'Arial',
            color: BUTTON_TEXT_COLOR,
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        buttonBg.on('pointerover', () => {
            buttonBg.setAlpha(0.8);
        });
        
        buttonBg.on('pointerout', () => {
            buttonBg.setAlpha(1);
        });
        
        buttonBg.on('pointerdown', () => {
            this.scene.start('MainScene');
        });
    }
}
