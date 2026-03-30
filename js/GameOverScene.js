/**
 * GameOverScene - 游戏结束/开始场景
 * 负责显示游戏开始界面和游戏结束界面
 * 包含标题、分数显示和重新开始按钮
 */
class GameOverScene extends Phaser.Scene {
    /**
     * 构造函数
     * 使用 'GameOverScene' 作为场景唯一标识
     */
    constructor() {
        super('GameOverScene');
    }

    /**
     * 创建场景
     * @param {Object} data - 传递的数据，包含 gameType 和 score
     */
    create(data) {
        // 游戏类型：'start'（开始界面）或 'gameover'（游戏结束）
        this.gameType = data.gameType || 'start';
        // 分数
        this.score = data.score || 0;

        // 获取屏幕尺寸
        const width = this.scale.width;
        const height = this.scale.height;

        // ==================== 创建半透明遮罩 ====================
        const overlay = this.add.rectangle(
            width / 2,
            height / 2,
            width,
            height,
            OVERLAY_COLOR,
            OVERLAY_ALPHA
        );

        // ==================== 根据游戏类型设置文本 ====================
        let titleText;
        let buttonText;
        let scoreText = '';

        if (this.gameType === 'start') {
            // 开始界面
            titleText = '砖块打击';
            buttonText = '开始游戏';
        } else if (this.gameType === 'gameover') {
            // 游戏结束界面
            titleText = '游戏结束';
            buttonText = '再试一次';
            scoreText = '得分: ' + (this.score || 0);
        }

        // ==================== 显示标题 ====================
        const title = this.add.text(width / 2, height / 2 - 80, titleText, {
            fontSize: TITLE_FONT_SIZE,
            fontFamily: 'Arial',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // ==================== 显示分数（仅游戏结束时） ====================
        if (scoreText) {
            this.add.text(width / 2, height / 2 - 20, scoreText, {
                fontSize: '32px',
                fontFamily: 'Arial',
                color: '#ffcc00',
                fontStyle: 'bold'
            }).setOrigin(0.5);
        }

        // ==================== 创建按钮 ====================
        // 按钮背景
        const buttonBg = this.add.rectangle(
            width / 2,
            height / 2 + 50,
            BUTTON_WIDTH,
            BUTTON_HEIGHT,
            BUTTON_COLOR
        ).setInteractive({ useHandCursor: true });  // 启用交互，手型光标

        // 按钮文字
        const buttonLabel = this.add.text(width / 2, height / 2 + 50, buttonText, {
            fontSize: UI_FONT_SIZE,
            fontFamily: 'Arial',
            color: BUTTON_TEXT_COLOR,
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // ==================== 按钮交互效果 ====================
        // 鼠标悬停时
        buttonBg.on('pointerover', () => {
            buttonBg.setAlpha(0.8);  // 透明度降低
        });

        // 鼠标离开时
        buttonBg.on('pointerout', () => {
            buttonBg.setAlpha(1);     // 恢复正常透明度
        });

        // 点击按钮时
        buttonBg.on('pointerdown', () => {
            this.scene.start('MainScene');
        });
    }
}
