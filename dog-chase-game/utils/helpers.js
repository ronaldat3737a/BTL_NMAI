const Helpers = {
    distance(x1, y1, x2, y2) {
        return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    },
    
    // Convert world coordinates to grid coordinates
    toGrid(val, tileSize) {
        return Math.floor(val / tileSize);
    },
    
    // Convert grid coordinates to world center coordinates
    toWorldCenter(val, tileSize) {
        return val * tileSize + tileSize / 2;
    }
};
