function pointInRect(px, py, rect) {
    return px >= rect.left && px <= rect.right && py >= rect.top && py <= rect.bottom;
}

function raycast(startX, startY, dirX, dirY, walls, bricks, maxDist, excludeHit) {
    for (let d = 0; d < maxDist; d += 2) {
        const cx = startX + dirX * d;
        const cy = startY + dirY * d;

        for (const wall of walls) {
            if (wall === excludeHit) continue;
            const wb = wall.getBounds();
            if (pointInRect(cx, cy, wb)) {
                const isVertical = wb.width < wb.height;
                return { point: { x: cx, y: cy }, hit: wall, hitType: isVertical ? 'vertical' : 'horizontal' };
            }
        }
        for (const brick of bricks) {
            if (brick === excludeHit) continue;
            if (pointInRect(cx, cy, brick.getBounds())) {
                const prevX = startX + dirX * (d - 2);
                const prevY = startY + dirY * (d - 2);
                const bb = brick.getBounds();
                const vertical = (prevX < bb.left || prevX > bb.right);
                return { point: { x: cx, y: cy }, hit: brick, hitType: vertical ? 'vertical' : 'horizontal' };
            }
        }
    }
    return { point: { x: startX + dirX * maxDist, y: startY + dirY * maxDist }, hit: null, hitType: null };
}

export function simulate(originX, originY, angleDeg, walls, bricks) {
    const angleRad = angleDeg * Math.PI / 180;
    const dirX = Math.cos(angleRad);
    const dirY = Math.sin(angleRad);

    const segments = [];
    const ghostBalls = [];

    const first = raycast(originX, originY, dirX, dirY, walls, bricks, 2000, null);
    segments.push({ start: { x: originX, y: originY }, end: first.point, hit: first.hit });
    ghostBalls.push(first.point);

    if (first.hit) {
        let bounceDirX = dirX;
        let bounceDirY = dirY;
        if (first.hitType === 'vertical') bounceDirX = -dirX;
        else bounceDirY = -dirY;

        const second = raycast(first.point.x, first.point.y, bounceDirX, bounceDirY, walls, bricks, 800, first.hit);
        segments.push({ start: first.point, end: second.point, hit: second.hit });
        ghostBalls.push(second.point);
    }

    return { segments, ghostBalls };
}