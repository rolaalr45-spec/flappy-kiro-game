// Game configuration
const GAME_CONFIG = {
    // Canvas settings (updated for wider size)
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 800,
    
    // Bee settings (adjusted for wider canvas)
    BEE_WIDTH: 60,
    BEE_HEIGHT: 50,
    BEE_GRAVITY: 0.6,
    BEE_JUMP_POWER: -10,
    BEE_START_X: 150,
    
    // Obstacle settings (adjusted for wider canvas)
    OBSTACLE_WIDTH: 100,
    OBSTACLE_GAP: 220,
    OBSTACLE_SPEED: 3,
    OBSTACLE_SPAWN_DISTANCE: 300,
    
    // Colors (updated with beautiful sky colors)
    COLORS: {
        SKY_TOP: '#87CEEB',      // Sky blue
        SKY_MID: '#B0E0E6',     // Powder blue  
        SKY_BOTTOM: '#F0F8FF',  // Alice blue
        PIPE_BODY: '#228B22',
        PIPE_BORDER: '#006400',
        PIPE_CAP: '#32CD32',
        BEE_YELLOW: '#FFD700',
        BEE_BLACK: '#000',
        SCORE_COLOR: '#FF6B35',
        CLOUD_COLOR: 'rgba(255, 255, 255, 0.9)'
    },
    
    // Audio settings
    AUDIO: {
        JUMP: 'assets/jump.wav',
        GAME_OVER: 'assets/game_over.wav'
    },
    
    // Images (updated to use new bee image)
    IMAGES: {
        BEE: 'assets/bee.png'
    },
    
    // Game mechanics (adjusted for wider canvas)
    DIFFICULTY: {
        EASY: {
            gravity: 0.5,
            obstacleSpeed: 2.5,
            obstacleGap: 240
        },
        NORMAL: {
            gravity: 0.6,
            obstacleSpeed: 3,
            obstacleGap: 220
        },
        HARD: {
            gravity: 0.7,
            obstacleSpeed: 4,
            obstacleGap: 200
        }
    }
};