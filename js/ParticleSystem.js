/**
 * ParticleSystem - 粒子特效系统
 * 负责创建和管理游戏中各种粒子特效
 * 目前主要用于砖块被击中时的爆炸特效
 */
class ParticleSystem {
    /**
     * @param {Phaser.Scene} scene - Phaser 场景引用
     */
    constructor(scene) {
        this.scene = scene;
        this.emitters = {};  // 粒子发射器映射表
        // 预创建各种颜色的粒子发射器
        this.createParticleEmitters();
    }

    /**
     * 创建粒子发射器
     * 为每种砖块颜色创建一个对应的粒子发射器
     * @private
     */
    createParticleEmitters() {
        // 砖块颜色对应的粒子颜色
        const brickColors = {
            'brick_red': 0xf23737,      // 红色砖块粒子
            'brick_purple': 0x835995,   // 紫色砖块粒子
            'brick_blue': 0x4abff0,     // 蓝色砖块粒子
            'brick_green': 0x9fce31,    // 绿色砖块粒子
            'brick_yellow': 0xffcc00    // 黄色砖块粒子
        };

        // 为每种砖块颜色创建粒子发射器
        for (const [textureKey, color] of Object.entries(brickColors)) {
            const emitter = this.scene.add.particles(0, 0, 'particle_burst', {
                speed: { min: 50, max: 150 },      // 粒子速度范围
                angle: { min: 0, max: 360 },       // 粒子发射角度（全方位）
                scale: { start: 0.8, end: 0 },    // 缩放：从0.8渐变到0
                alpha: { start: 1, end: 0 },       // 透明度：从1渐变到0
                tint: color,                        // 粒子颜色
                lifespan: 400,                     // 粒子存活时间（毫秒）
                gravityY: 0,                      // Y轴重力（无重力）
                quantity: 15,                     // 每次爆炸的粒子数量
                emitting: false,                   // 默认不发射
                blendMode: 'ADD'                   // 混合模式（叠加）
            });
            emitter.setDepth(15);  // 设置渲染层级
            this.emitters[textureKey] = emitter;
        }

        // 创建默认粒子发射器（用于未匹配到颜色时）
        const defaultEmitter = this.scene.add.particles(0, 0, 'particle_burst', {
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.8, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: 0xffff00,            // 默认黄色
            lifespan: 400,
            gravityY: 0,
            quantity: 15,
            emitting: false,
            blendMode: 'ADD'
        });
        defaultEmitter.setDepth(15);
        this.emitters['default'] = defaultEmitter;
    }

    /**
     * 创建砖块击中特效
     * 在指定位置触发粒子爆炸效果
     * @param {number} x - 爆炸中心X坐标
     * @param {number} y - 爆炸中心Y坐标
     * @param {string} textureKey - 砖块纹理键（用于匹配颜色）
     * @param {number} brickScale - 砖块缩放比例（影响粒子大小）
     */
    createBrickHitEffect(x, y, textureKey, brickScale = 1) {
        // 获取对应颜色的发射器，如果不存在则使用默认发射器
        const emitter = this.emitters[textureKey] || this.emitters['default'];

        // 触发爆炸：发射15个粒子
        emitter.explode(15, x, y, {
            // 粒子大小基于砖块缩放
            scale: { start: brickScale * 0.8, end: 0 }
        });
    }
}
