// Sunflower Obstacle Renderer for Flappy Kiro
class SunflowerObstacleRenderer {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.sunflowerImage = null;
        this.leafPattern = null;
        this.initializePatterns();
    }
    
    initializePatterns() {
        // Create patterns for more realistic textures
        this.createLeafPattern();
    }
    
    createLeafPattern() {
        // Create a small canvas for leaf pattern
        const patternCanvas = document.createElement('canvas');
        patternCanvas.width = 20;
        patternCanvas.height = 30;
        const patternCtx = patternCanvas.getContext('2d');
        
        // Draw leaf pattern
        patternCtx.fillStyle = '#228B22';
        patternCtx.fillRect(0, 0, 20, 30);
        
        // Add leaf details
        patternCtx.strokeStyle = '#006400';
        patternCtx.lineWidth = 1;
        patternCtx.beginPath();
        patternCtx.moveTo(10, 5);
        patternCtx.lineTo(10, 25);
        patternCtx.moveTo(5, 10);
        patternCtx.lineTo(15, 15);
        patternCtx.moveTo(5, 20);
        patternCtx.lineTo(15, 15);
        patternCtx.stroke();
        
        this.leafPattern = this.ctx.createPattern(patternCanvas, 'repeat');
    }
    
    drawSunflowerStalk(x, topHeight, bottomY, width) {
        const ctx = this.ctx;
        
        // Draw main stalk (green stem) - much larger and more visible
        const stalkWidth = width * 0.8;
        const stalkX = x + (width - stalkWidth) / 2;
        
        // Top stalk
        if (topHeight > 0) {
            this.drawStalkSegment(stalkX, 0, stalkWidth, topHeight, true);
            // Add MUCH LARGER sunflower head at the bottom of top stalk
            this.drawSunflowerHead(stalkX + stalkWidth/2, topHeight - 50, 45);
        }
        
        // Bottom stalk
        if (bottomY < this.canvas.height) {
            this.drawStalkSegment(stalkX, bottomY, stalkWidth, this.canvas.height - bottomY, false);
            // Add MUCH LARGER sunflower head at the top of bottom stalk
            this.drawSunflowerHead(stalkX + stalkWidth/2, bottomY + 50, 45);
        }
        
        // Add more leaves along the stalks
        this.drawLeavesOnStalk(stalkX, 0, stalkWidth, topHeight, true);
        this.drawLeavesOnStalk(stalkX, bottomY, stalkWidth, this.canvas.height - bottomY, false);
    }
    
    drawStalkSegment(x, y, width, height, isTop) {
        const ctx = this.ctx;
        
        // Enhanced main stalk body with better gradients
        const gradient = ctx.createLinearGradient(x, y, x + width, y);
        gradient.addColorStop(0, '#1B5E20');
        gradient.addColorStop(0.2, '#2E7D32');
        gradient.addColorStop(0.5, '#4CAF50');
        gradient.addColorStop(0.8, '#2E7D32');
        gradient.addColorStop(1, '#1B5E20');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, width, height);
        
        // Add more detailed texture lines
        ctx.strokeStyle = '#0D4E14';
        ctx.lineWidth = 2;
        for (let i = 0; i < height; i += 15) {
            ctx.beginPath();
            ctx.moveTo(x + 2, y + i);
            ctx.lineTo(x + width - 2, y + i);
            ctx.stroke();
        }
        
        // Add vertical texture lines for more realism
        ctx.strokeStyle = '#388E3C';
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
            const lineX = x + (width / 4) * (i + 1);
            ctx.beginPath();
            ctx.moveTo(lineX, y);
            ctx.lineTo(lineX, y + height);
            ctx.stroke();
        }
        
        // Enhanced side shading
        const shadowGradient = ctx.createLinearGradient(x, y, x + 8, y);
        shadowGradient.addColorStop(0, 'rgba(13, 78, 20, 0.6)');
        shadowGradient.addColorStop(1, 'rgba(13, 78, 20, 0)');
        ctx.fillStyle = shadowGradient;
        ctx.fillRect(x, y, 8, height);
        
        const highlightGradient = ctx.createLinearGradient(x + width - 8, y, x + width, y);
        highlightGradient.addColorStop(0, 'rgba(13, 78, 20, 0)');
        highlightGradient.addColorStop(1, 'rgba(13, 78, 20, 0.4)');
        ctx.fillStyle = highlightGradient;
        ctx.fillRect(x + width - 8, y, 8, height);
    }
    
    drawLeavesOnStalk(x, y, width, height, isTop) {
        const ctx = this.ctx;
        const leafCount = Math.floor(height / 60); // More spaced out leaves
        
        for (let i = 0; i < leafCount; i++) {
            const leafY = y + (i * 60) + 30;
            const side = i % 2; // Alternate sides
            
            if (leafY >= y && leafY <= y + height - 30) {
                this.drawLeaf(x + (side * width), leafY, side === 0 ? 1 : -1);
            }
        }
    }
    
    drawLeaf(x, y, direction) {
        const ctx = this.ctx;
        
        ctx.save();
        ctx.translate(x, y);
        
        // Larger, more detailed leaf shape
        const leafGradient = ctx.createRadialGradient(0, 0, 0, direction * 20, 0, 25);
        leafGradient.addColorStop(0, '#66BB6A');
        leafGradient.addColorStop(0.7, '#4CAF50');
        leafGradient.addColorStop(1, '#2E7D32');
        
        ctx.fillStyle = leafGradient;
        ctx.beginPath();
        ctx.ellipse(direction * 20, 0, 18, 12, direction * Math.PI/5, 0, Math.PI * 2);
        ctx.fill();
        
        // Enhanced leaf outline
        ctx.strokeStyle = '#1B5E20';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // More detailed leaf veins
        ctx.strokeStyle = '#0D4E14';
        ctx.lineWidth = 1;
        ctx.beginPath();
        // Main vein
        ctx.moveTo(0, 0);
        ctx.lineTo(direction * 18, 0);
        // Side veins
        ctx.moveTo(direction * 6, -4);
        ctx.lineTo(direction * 12, -2);
        ctx.moveTo(direction * 6, 4);
        ctx.lineTo(direction * 12, 2);
        ctx.moveTo(direction * 12, -6);
        ctx.lineTo(direction * 16, -3);
        ctx.moveTo(direction * 12, 6);
        ctx.lineTo(direction * 16, 3);
        ctx.stroke();
        
        ctx.restore();
    }
    
    drawSunflowerHead(x, y, size) {
        const ctx = this.ctx;
        
        ctx.save();
        ctx.translate(x, y);
        
        // MUCH LARGER outer petals (bright yellow) - more petals for better visibility
        const petalCount = 20;
        
        for (let i = 0; i < petalCount; i++) {
            const angle = (i / petalCount) * Math.PI * 2;
            ctx.save();
            ctx.rotate(angle);
            
            // MUCH LARGER petal shape with bright YELLOW gradient (not orange)
            const petalGradient = ctx.createRadialGradient(0, 0, 0, size * 1.2, 0, size * 0.8);
            petalGradient.addColorStop(0, '#FFFF00');  // Pure bright yellow
            petalGradient.addColorStop(0.3, '#FFD700'); // Gold yellow
            petalGradient.addColorStop(0.7, '#FFC107'); // Amber yellow
            petalGradient.addColorStop(1, '#FFB300');   // Deep yellow (no orange)
            
            ctx.fillStyle = petalGradient;
            ctx.beginPath();
            // MUCH LARGER petals
            ctx.ellipse(size * 1.0, 0, size * 0.7, size * 0.3, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Strong petal outline for visibility (yellow tone)
            ctx.strokeStyle = '#E6A100';
            ctx.lineWidth = 3;
            ctx.stroke();
            
            // Add multiple petal texture lines for detail (yellow tones)
            ctx.strokeStyle = '#FFD54F';
            ctx.lineWidth = 2;
            for (let j = 0; j < 3; j++) {
                ctx.beginPath();
                ctx.moveTo(size * 0.3, (j - 1) * size * 0.1);
                ctx.lineTo(size * 1.5, (j - 1) * size * 0.1);
                ctx.stroke();
            }
            
            ctx.restore();
        }
        
        // MUCH LARGER center (dark brown/black) with strong gradient
        const centerGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.7);
        centerGradient.addColorStop(0, '#8D6E63');   // Light brown
        centerGradient.addColorStop(0.3, '#5D4037'); // Medium brown
        centerGradient.addColorStop(0.7, '#3E2723'); // Dark brown
        centerGradient.addColorStop(1, '#1C0E0A');   // Very dark
        
        ctx.fillStyle = centerGradient;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.7, 0, Math.PI * 2);
        ctx.fill();
        
        // Strong center outline for visibility
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.stroke();
        
        // MUCH MORE DETAILED center pattern (seeds) - highly visible
        for (let ring = 0; ring < 5; ring++) {
            const seedCount = 6 + (ring * 6);
            const ringRadius = (size * 0.1) + (ring * size * 0.1);
            
            for (let i = 0; i < seedCount; i++) {
                const angle = (i / seedCount) * Math.PI * 2 + (ring * 0.5);
                const seedX = Math.cos(angle) * ringRadius;
                const seedY = Math.sin(angle) * ringRadius;
                
                // Larger, more visible seeds
                ctx.fillStyle = '#A1887F';
                ctx.beginPath();
                ctx.arc(seedX, seedY, 3, 0, Math.PI * 2);
                ctx.fill();
                
                // Strong seed outline
                ctx.strokeStyle = '#4E342E';
                ctx.lineWidth = 1;
                ctx.stroke();
                
                // Bright highlight on seeds
                ctx.fillStyle = '#D7CCC8';
                ctx.beginPath();
                ctx.arc(seedX - 1, seedY - 1, 1, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        // Add extra bright center highlight for maximum visibility
        ctx.fillStyle = '#BCAAA4';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.15, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
    
    // Method to draw complete sunflower obstacles (replaces pipe drawing)
    drawSunflowerObstacles(obstacles) {
        for (const obstacle of obstacles) {
            this.drawSunflowerStalk(
                obstacle.x, 
                obstacle.topHeight, 
                obstacle.bottomY, 
                obstacle.width || 60
            );
        }
    }
}