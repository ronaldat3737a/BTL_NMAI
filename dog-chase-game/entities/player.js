class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 24;
        this.height = 24;
        this.speed = 3.5;
        this.color = "#3498db";
        this.facingX = 1;
        this.facingY = 0;
        this.cooldown = 0;
    }

    update(input, grid, game) {
        let dx = 0;
        let dy = 0;

        if (input.keys['w'] || input.keys['arrowup']) dy -= this.speed;
        if (input.keys['s'] || input.keys['arrowdown']) dy += this.speed;
        if (input.keys['a'] || input.keys['arrowleft']) dx -= this.speed;
        if (input.keys['d'] || input.keys['arrowright']) dx += this.speed;

        // Save facing direction for throwing
        if (dx !== 0 || dy !== 0) {
            this.facingX = dx;
            this.facingY = dy;
        }

        // Horizontal movement collision
        if (!grid.checkCollision(this.x + dx, this.y, this.width, this.height)) {
            this.x += dx;
        }
        
        // Vertical movement collision
        if (!grid.checkCollision(this.x, this.y + dy, this.width, this.height)) {
            this.y += dy;
        }

        // Throw flip-flop
        if (this.cooldown > 0) this.cooldown--;
        
        if (input.keys[' '] && this.cooldown === 0) {
            let projX = this.x + this.width/2;
            let projY = this.y + this.height/2;
            game.addProjectile(new Projectile(projX, projY, this.facingX, this.facingY));
            this.cooldown = 30; // ~0.5s at 60fps
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Draw face/direction
        ctx.fillStyle = "#ecf0f1";
        ctx.beginPath();
        let cx = this.x + this.width/2;
        let cy = this.y + this.height/2;
        
        // Simple direction indicator
        let nx = this.facingX === 0 ? 0 : this.facingX / Math.abs(this.facingX);
        let ny = this.facingY === 0 ? 0 : this.facingY / Math.abs(this.facingY);
        
        ctx.arc(cx + nx * 8, cy + ny * 8, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}