/**
 * BrickStriker 游戏常量配置
 * 包含游戏的各种配置参数，如网格、墙壁、发射器、砖块、UI 等
 */

// ==================== 网格配置 ====================
/** 网格列数 */
const GRID_COLS = 8;
/** 网格行数 */
const GRID_ROWS = 10;
/** 单元格大小（像素）- 决定每个砖块的大小 */
const CELL_SIZE = 60;
/** 网格内边距 */
const GRID_PADDING = 10;
/** 每回合发射的球数量 */
const BALL_COUNT = 20;

// ==================== 墙壁配置 ====================
/** 墙壁厚度（像素） */
const WALL_THICKNESS = 10;
/** 左右墙壁颜色 */
const WALL_COLOR = 0x4a69bd;
/** 底部墙壁颜色 */
const BOTTOM_WALL_COLOR = 0x2c3a47;
/** 网格边框颜色 */
const GRID_BORDER_COLOR = 0x3a4a6a;

// ==================== 发射器与球配置 ====================
/** 发射器半径 */
const LAUNCHER_RADIUS = 12;
/** 球发射速度（像素/秒） */
const LAUNCHER_SPEED = 700;
/** 球的碰撞半径 */
const BALL_RADIUS = 8;
/** 球颜色（白色） */
const BALL_COLOR = 0xffffff;
/** 球发射延迟（毫秒）- 控制每两个球之间的发射间隔 */
const BALL_LAUNCH_DELAY = 48;

// ==================== 砖块配置 ====================
/** 砖块颜色数组（红、黄、蓝、粉、紫、蓝紫） */
const BRICK_COLORS = [0xff6b6b, 0xfeca57, 0x48dbfb, 0xff9ff3, 0x54a0ff, 0x5f27cd];
/** 砖块生成概率 - 每行生成砖块的可能性 */
const BRICK_SPAWN_RATE = 0.7;
/** 砖块最小生命值 */
const BRICK_MIN_HEALTH = 5;
/** 砖块最大生命值 */
const BRICK_MAX_HEALTH = 50;
/** 初始砖块行数 - 游戏开始时生成的砖块行数 */
const INITIAL_BRICK_ROWS = 3;

// ==================== 滑块（发射角度控制）配置 ====================
/** 滑块轨道宽度 */
const SLIDER_WIDTH = CELL_SIZE * 6;
/** 滑块轨道高度 */
const SLIDER_HEIGHT = 10;
/** 滑块手柄半径 */
const SLIDER_HANDLE_RADIUS = 12;
/** 滑块轨道颜色 */
const SLIDER_COLOR = 0x2c3a47;
/** 滑块手柄颜色 */
const HANDLE_COLOR = 0x00d9ff;
/** 发射角度指示线颜色 */
const ANGLE_LINE_COLOR = 0x00d9ff;

// ==================== 发射角度范围 ====================
/** 最小发射角度（度）- 左侧发射，负值表示向上 */
const LAUNCH_ANGLE_MIN = -170;
/** 最大发射角度（度）- 右侧发射 */
const LAUNCH_ANGLE_MAX = -10;

// ==================== UI 配置 ====================
/** UI 字体大小 */
const UI_FONT_SIZE = '28px';
/** UI 字体颜色 */
const UI_FONT_COLOR = '#00d9ff';

// ==================== 游戏结束界面配置 ====================
/** 遮罩层颜色 */
const OVERLAY_COLOR = 0x000000;
/** 遮罩层透明度 */
const OVERLAY_ALPHA = 0.85;
/** 标题字体大小 */
const TITLE_FONT_SIZE = '64px';
/** 按钮宽度 */
const BUTTON_WIDTH = 200;
/** 按钮高度 */
const BUTTON_HEIGHT = 60;
/** 按钮背景颜色 */
const BUTTON_COLOR = 0x00d9ff;
/** 按钮文字颜色 */
const BUTTON_TEXT_COLOR = '#000000';
