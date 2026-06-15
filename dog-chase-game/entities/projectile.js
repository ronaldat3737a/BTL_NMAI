class Projectile {
    constructor(x, y, dirX, dirY) {
        this.x = x;
        this.y = y;
        this.radius = 5;
        this.speed = 8;
        
        // Normalize direction
        let length = Math.sqrt(dirX*dirX + dirY*dirY);
        if(length === 0) {
            this.vx = this.speed; // default to right
            this.vy = 0;
        } else {
            this.vx = (dirX / length) * this.speed;
            this.vy = (dirY / length) * this.speed;
        }
        this.active = true;
    }

    update(grid) {
        if (!this.active) return;
        
        this.x += this.vx;
        this.y += this.vy;
        
        // Check wall collision
        if (grid.checkCollision(this.x - this.radius, this.y - this.radius, this.radius * 2, this.radius * 2)) {
            this.active = false;
        }
    }

    draw(ctx) {
        if (!this.active) return;
        ctx.fillStyle = "#e74c3c"; // Red flip-flop
        ctx.beginPath();
        // A simple flip-flop shape
        ctx.ellipse(this.x, this.y, this.radius + 3, this.radius, Math.atan2(this.vy, this.vx), 0, Math.PI * 2);
        ctx.fill();
    }
}