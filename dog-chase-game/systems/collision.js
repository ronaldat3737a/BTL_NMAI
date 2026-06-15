const CollisionSystem = {
    checkAABB(x1, y1, w1, h1, x2, y2, w2, h2) {
        return x1 < x2 + w2 &&
               x1 + w1 > x2 &&
               y1 < y2 + h2 &&
               y1 + h1 > y2;
    },

    checkCircleAABB(cx, cy, radius, x, y, w, h) {
        let testX = cx;
        let testY = cy;

        if (cx < x) testX = x;
        else if (cx > x + w) testX = x + w;

        if (cy < y) testY = y;
        else if (cy > y + h) testY = y + h;

        let distX = cx - testX;
        let distY = cy - testY;
        let distance = Math.sqrt((distX*distX) + (distY*distY));

        return distance <= radius;
    }
};