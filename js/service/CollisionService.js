export function getBounceDirection(ballBounds, targetBounds) {
    const ballCX = ballBounds.centerX;
    const ballCY = ballBounds.centerY;
    const targetCX = targetBounds.centerX;
    const targetCY = targetBounds.centerY;

    const overlapX = (ballBounds.width / 2) + (targetBounds.width / 2)
                     - Math.abs(ballCX - targetCX);
    const overlapY = (ballBounds.height / 2) + (targetBounds.height / 2)
                     - Math.abs(ballCY - targetCY);

    return {
        flipX: overlapX < overlapY,
        flipY: overlapX >= overlapY
    };
}

export function clampInBounds(x, y, minX, maxX, minY, maxY, margin) {
    return {
        x: Math.max(minX + margin, Math.min(maxX - margin, x)),
        y: Math.max(minY + margin, Math.min(maxY - margin, y))
    };
}