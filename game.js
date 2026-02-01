// Flappy Kiro Game - لعبة النحلة الطائرة
class FlappyKiro {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        
        // Game state
        this.gameState = 'loading'; // loading, waiting, playing, gameOver
        this.score = 0;
        this.highScore = localStorage.getItem('flappyKiroHighScore') || 0;
        this.highScoreElement.textContent = this.highScore;
        
        // Bee properties (adjusted for 400x600 canvas)
        this.bee = {
            x: 100,
            y: this.canvas.height / 2,
            width: 50,
            height: 40,
            velocity: 0,
            gravity: 0.4,
            jumpPower: -8,
            rotation: 0
        };
        
        // Load bee image (use best available image)
        this.beeImage = new Image();
        // Try to use the new high-quality bee image first
        this.beeImage.src = 'assets/tl.webp';
        this.beeImageLoaded = false;
        this.beeImage.onload = () => {
            this.beeImageLoaded = true;
            console.log('New high-quality bee image (tl.webp) loaded successfully!');
        };
        this.beeImage.onerror = () => {
            console.log('tl.webp not found, trying نحلع جديده.png...');
            this.beeImage.src = 'assets/نحلع جديده.png';
            this.beeImage.onload = () => {
                this.beeImageLoaded = true;
                console.log('Fallback bee image loaded successfully!');
            };
            this.beeImage.onerror = () => {
                console.log('نحلع جديده.png not found, trying نحله_جديدة.png...');
                this.beeImage.src = 'assets/نحله_جديدة.png';
                this.beeImage.onload = () => {
                    this.beeImageLoaded = true;
                    console.log('Second fallback bee image loaded successfully!');
                };
                this.beeImage.onerror = () => {
                    console.log('نحله_جديدة.png not found, trying نحله.png...');
                    this.beeImage.src = 'assets/نحله.png';
                    this.beeImage.onload = () => {
                        this.beeImageLoaded = true;
                        console.log('Original bee image loaded successfully!');
                    };
                    this.beeImage.onerror = () => {
                        console.log('نحله.png not found, trying نحله2.png...');
                        this.beeImage.src = 'assets/نحله2.png';
                    };
                };
            };
        };
        
        // Obstacles (adjusted for 400x600 canvas)
        this.obstacles = [];
        this.obstacleWidth = 80;
        this.obstacleGap = 180;
        this.obstacleSpeed = 2;
        
        // Initialize new systems
        this.assetManager = new AssetManager();
        this.sunflowerRenderer = new SunflowerObstacleRenderer(this.canvas, this.ctx);
        this.audioSystem = new EnhancedAudioSystem();
        
        // Particle system
        this.particles = new ParticleSystem(this.canvas, this.ctx);
        
        // Initialize
        this.init();
    }
    
    async init() {
        this.bindEvents();
        
        // Load all assets
        console.log('Loading game assets...');
        await this.assetManager.loadAllAssets();
        await this.audioSystem.loadBeeAudioAssets(this.assetManager);
        
        // Game is ready
        this.gameState = 'waiting';
        console.log('Game initialized successfully!');
        
        this.gameLoop();
        this.drawWelcomeScreen();
    }
    
    bindEvents() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.handleInput();
            }
        });
        
        // Mouse/touch controls
        this.canvas.addEventListener('click', () => {
            this.handleInput();
        });
        
        // Touch controls for mobile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleInput();
        });
    }
    
    handleInput() {
        if (this.gameState === 'loading') {
            return; // Don't allow input while loading
        } else if (this.gameState === 'waiting') {
            this.startGame();
        } else if (this.gameState === 'playing') {
            this.jump();
        } else if (this.gameState === 'gameOver') {
            this.resetGame();
        }
    }
    
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.bee.y = this.canvas.height / 2;
        this.bee.velocity = 0;
        this.obstacles = [];
        this.generateObstacle();
    }
    
    jump() {
        this.bee.velocity = this.bee.jumpPower;
        this.bee.rotation = -0.3;
        
        // Use new bee buzz sound
        this.audioSystem.playBeeBuzz();
        
        // Create jump particles
        this.particles.createTrail(this.bee.x + this.bee.width/2, this.bee.y + this.bee.height);
    }
    
    playSound(audio) {
        // This method is kept for backward compatibility but deprecated
        // New audio system should be used instead
        try {
            audio.currentTime = 0;
            audio.play().catch(e => console.log('Audio play failed:', e));
        } catch (e) {
            console.log('Audio error:', e);
        }
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        // Update bee physics
        this.bee.velocity += this.bee.gravity;
        this.bee.y += this.bee.velocity;
        
        // Rotate bee based on velocity
        this.bee.rotation = Math.min(Math.max(this.bee.velocity * 0.1, -0.5), 0.5);
        
        // Update obstacles
        this.updateObstacles();
        
        // Update particles
        this.particles.update();
        
        // Check collisions
        this.checkCollisions();
        
        // Check if bee is out of bounds
        if (this.bee.y > this.canvas.height || this.bee.y < 0) {
            this.gameOver();
        }
    }
    
    updateObstacles() {
        // Move obstacles
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            obstacle.x -= this.obstacleSpeed;
            
            // Remove obstacles that are off screen
            if (obstacle.x + this.obstacleWidth < 0) {
                this.obstacles.splice(i, 1);
                this.score++;
                this.scoreElement.textContent = this.score;
                
                // Add score animation
                this.scoreElement.classList.add('score-update');
                setTimeout(() => {
                    this.scoreElement.classList.remove('score-update');
                }, 300);
                
                // Create celebration particles
                this.particles.createExplosion(50, 50, '#32CD32');
            }
        }
        
        // Generate new obstacles
        if (this.obstacles.length === 0 || this.obstacles[this.obstacles.length - 1].x < this.canvas.width - 200) {
            this.generateObstacle();
        }
    }
    
    generateObstacle() {
        const minHeight = 50;
        const maxHeight = this.canvas.height - this.obstacleGap - minHeight;
        const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
        
        this.obstacles.push({
            x: this.canvas.width,
            topHeight: topHeight,
            bottomY: topHeight + this.obstacleGap,
            width: this.obstacleWidth,
            type: 'sunflower'
        });
    }
    
    checkCollisions() {
        for (const obstacle of this.obstacles) {
            // Check if bee is within obstacle x range
            if (this.bee.x + this.bee.width > obstacle.x && 
                this.bee.x < obstacle.x + this.obstacleWidth) {
                
                // Check if bee hits top or bottom obstacle
                if (this.bee.y < obstacle.topHeight || 
                    this.bee.y + this.bee.height > obstacle.bottomY) {
                    this.gameOver();
                    return;
                }
            }
        }
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        
        // Use new bee sad sound
        this.audioSystem.playBeeSadSound();
        
        // Create explosion effect
        this.particles.createExplosion(
            this.bee.x + this.bee.width/2, 
            this.bee.y + this.bee.height/2, 
            '#FF6B35'
        );
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('flappyKiroHighScore', this.highScore);
            this.highScoreElement.textContent = this.highScore;
        }
    }
    
    resetGame() {
        this.gameState = 'waiting';
        this.bee.y = this.canvas.height / 2;
        this.bee.velocity = 0;
        this.bee.rotation = 0;
        this.obstacles = [];
        this.score = 0;
        this.scoreElement.textContent = this.score;
    }
    
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background
        this.drawBackground();
        
        // Draw obstacles (sunflowers instead of pipes)
        this.drawObstacles();
        
        // Draw bee
        this.drawBee();
        
        // Draw particles
        this.particles.draw();
        
        // Draw UI based on game state
        if (this.gameState === 'loading') {
            this.drawLoadingScreen();
        } else if (this.gameState === 'waiting') {
            this.drawWelcomeScreen();
        } else if (this.gameState === 'gameOver') {
            this.drawGameOverScreen();
        }
    }
    
    drawBackground() {
        // Beautiful sky gradient - more sky blue
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');    // Sky blue at top
        gradient.addColorStop(0.3, '#B0E0E6');  // Powder blue
        gradient.addColorStop(0.7, '#E0F6FF');  // Alice blue
        gradient.addColorStop(1, '#F0F8FF');    // Light blue at bottom
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Beautiful fluffy clouds for 400px width canvas
        this.drawFluffyCloud(80, 100, 35);
        this.drawFluffyCloud(200, 140, 30);
        this.drawFluffyCloud(320, 80, 40);
        this.drawFluffyCloud(60, 200, 28);
        this.drawFluffyCloud(250, 250, 38);
        this.drawFluffyCloud(350, 220, 32);
        this.drawFluffyCloud(120, 320, 30);
        this.drawFluffyCloud(280, 380, 35);
    }
    
    drawFluffyCloud(x, y, size) {
        this.ctx.save();
        
        // Create fluffy cloud with multiple circles
        const cloudGradient = this.ctx.createRadialGradient(x, y, 0, x, y, size * 2);
        cloudGradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        cloudGradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.7)');
        cloudGradient.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
        
        this.ctx.fillStyle = cloudGradient;
        
        // Main cloud body
        this.ctx.beginPath();
        this.ctx.arc(x, y, size, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Additional cloud puffs for fluffiness
        this.ctx.beginPath();
        this.ctx.arc(x + size * 0.6, y - size * 0.2, size * 0.8, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(x - size * 0.6, y - size * 0.1, size * 0.7, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(x + size * 0.3, y + size * 0.4, size * 0.6, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.arc(x - size * 0.3, y + size * 0.3, size * 0.5, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Add subtle cloud shadows for depth
        this.ctx.fillStyle = 'rgba(200, 200, 200, 0.2)';
        this.ctx.beginPath();
        this.ctx.arc(x + size * 0.1, y + size * 0.1, size * 0.9, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.restore();
    }
    
    drawBee() {
        this.ctx.save();
        
        // Move to bee center and rotate
        this.ctx.translate(this.bee.x + this.bee.width/2, this.bee.y + this.bee.height/2);
        this.ctx.rotate(this.bee.rotation);
        
        if (this.beeImageLoaded) {
            // Draw the actual bee image with proper transparency handling
            this.ctx.drawImage(
                this.beeImage, 
                -this.bee.width/2, 
                -this.bee.height/2, 
                this.bee.width, 
                this.bee.height
            );
        } else {
            // Fallback: Draw bee with canvas if image not loaded
            // Draw bee body (yellow with black stripes)
            this.ctx.fillStyle = '#FFD700';
            this.ctx.fillRect(-this.bee.width/2, -this.bee.height/2, this.bee.width, this.bee.height);
            
            // Black stripes
            this.ctx.fillStyle = '#000';
            this.ctx.fillRect(-this.bee.width/2, -this.bee.height/2 + 10, this.bee.width, 4);
            this.ctx.fillRect(-this.bee.width/2, -this.bee.height/2 + 20, this.bee.width, 4);
            
            // Wings
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 1;
            
            // Left wing
            this.ctx.beginPath();
            this.ctx.ellipse(-this.bee.width/2 - 5, -this.bee.height/2 + 8, 18, 10, 0, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
            
            // Right wing
            this.ctx.beginPath();
            this.ctx.ellipse(this.bee.width/2 + 5, -this.bee.height/2 + 8, 18, 10, 0, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
            
            // Antennae
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(-8, -this.bee.height/2);
            this.ctx.lineTo(-12, -this.bee.height/2 - 10);
            this.ctx.moveTo(8, -this.bee.height/2);
            this.ctx.lineTo(12, -this.bee.height/2 - 10);
            this.ctx.stroke();
            
            // Antennae tips
            this.ctx.fillStyle = '#000';
            this.ctx.beginPath();
            this.ctx.arc(-12, -this.bee.height/2 - 10, 3, 0, Math.PI * 2);
            this.ctx.arc(12, -this.bee.height/2 - 10, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
    
    drawObstacles() {
        // Use sunflower renderer instead of drawing pipes
        this.sunflowerRenderer.drawSunflowerObstacles(this.obstacles);
    }
    
    drawLoadingScreen() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Loading text (adjusted for smaller canvas)
        this.ctx.fillStyle = '#FFD700';
        this.ctx.font = 'bold 28px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('🐝 تحميل اللعبة... 🐝', this.canvas.width/2, this.canvas.height/2);
        
        this.ctx.fillStyle = '#FFF';
        this.ctx.font = '16px Arial';
        this.ctx.fillText('جاري تحضير أصوات النحلة وسوق دوار الشمس', this.canvas.width/2, this.canvas.height/2 + 40);
    }
    
    drawWelcomeScreen() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Welcome text (adjusted for smaller canvas)
        this.ctx.fillStyle = '#FFD700';
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('🐝 Flappy Kiro 🐝', this.canvas.width/2, this.canvas.height/2 - 60);
        
        this.ctx.fillStyle = '#FFF';
        this.ctx.font = '20px Arial';
        this.ctx.fillText('اضغط مسطحة المسافة أو انقر للبدء', this.canvas.width/2, this.canvas.height/2);
        
        this.ctx.font = '16px Arial';
        this.ctx.fillText('ساعد النحلة على تجنب سوق دوار الشمس!', this.canvas.width/2, this.canvas.height/2 + 35);
    }
    
    drawGameOverScreen() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Game Over text (adjusted for smaller canvas)
        this.ctx.fillStyle = '#FF6B35';
        this.ctx.font = 'bold 40px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('انتهت اللعبة!', this.canvas.width/2, this.canvas.height/2 - 60);
        
        this.ctx.fillStyle = '#FFD700';
        this.ctx.font = '24px Arial';
        this.ctx.fillText(`النقاط: ${this.score}`, this.canvas.width/2, this.canvas.height/2 - 15);
        
        if (this.score === this.highScore && this.score > 0) {
            this.ctx.fillStyle = '#FF6B35';
            this.ctx.font = 'bold 18px Arial';
            this.ctx.fillText('🎉 رقم قياسي جديد! 🎉', this.canvas.width/2, this.canvas.height/2 + 15);
        }
        
        this.ctx.fillStyle = '#FFF';
        this.ctx.font = '16px Arial';
        this.ctx.fillText('اضغط مسطحة المسافة أو انقر للعب مرة أخرى', this.canvas.width/2, this.canvas.height/2 + 55);
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Start the game when page loads
window.addEventListener('load', () => {
    new FlappyKiro();
});