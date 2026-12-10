import { SnowConfig, Snowflake, SnowPointerState } from './snow-effect.model';

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function createSnowflake(
  width: number,
  height: number,
  config: SnowConfig,
  startAtTop = false
): Snowflake {
  const radius = randomBetween(config.minRadius, config.maxRadius);
  const depthFactor = (radius - config.minRadius) / Math.max(config.maxRadius - config.minRadius, 0.1);

  return {
    x: Math.random() * width,
    y: startAtTop ? -radius * 2 : Math.random() * height,
    radius,
    speedY: randomBetween(config.minSpeed, config.maxSpeed) * (0.6 + depthFactor * 0.6),
    speedX: config.wind * (0.5 + depthFactor * 0.7),
    vx: 0,
    vy: 0,
    opacity: config.opacity * (0.45 + depthFactor * 0.55),
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: randomBetween(0.01, 0.03),
  };
}

export function applyPointerImpulse(
  flakes: Snowflake[],
  originX: number,
  originY: number,
  radius: number,
  strength: number
): void {
  const radiusSq = radius * radius;

  for (const flake of flakes) {
    const dx = flake.x - originX;
    const dy = flake.y - originY;
    const distSq = dx * dx + dy * dy;

    if (distSq === 0 || distSq > radiusSq) {
      continue;
    }

    const dist = Math.sqrt(distSq);
    const falloff = 1 - dist / radius;
    const force = falloff * strength;

    flake.vx += (dx / dist) * force;
    flake.vy += (dy / dist) * force;
  }
}

export function stepSnowflake(
  flake: Snowflake,
  width: number,
  height: number,
  config: SnowConfig,
  pointer: SnowPointerState
): void {
  flake.swayPhase += flake.swaySpeed;

  if (config.interactive && pointer.active) {
    const dx = flake.x - pointer.x;
    const dy = flake.y - pointer.y;
    const radius = config.interactionRadius;
    const distSq = dx * dx + dy * dy;

    if (distSq > 0 && distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      const falloff = 1 - dist / radius;
      const push = falloff * config.interactionStrength * 0.45;

      flake.vx += (dx / dist) * push + pointer.vx * falloff * 0.08;
      flake.vy += (dy / dist) * push + pointer.vy * falloff * 0.08;
    }
  }

  flake.vx *= 0.94;
  flake.vy *= 0.94;

  flake.y += flake.speedY + flake.vy;
  flake.x += flake.speedX + flake.vx + Math.sin(flake.swayPhase) * 0.45;

  if (flake.y - flake.radius > height) {
    Object.assign(flake, createSnowflake(width, height, config, true));
    return;
  }

  if (flake.x - flake.radius > width) {
    flake.x = -flake.radius;
  } else if (flake.x + flake.radius < 0) {
    flake.x = width + flake.radius;
  }
}

export function resolveBackgroundImageUrl(imageUrl: string, baseHref: string | null): string {
  if (!imageUrl) {
    return '';
  }
  if (/^(https?:\/\/|data:)/.test(imageUrl)) {
    return `url(${imageUrl})`;
  }
  const base = baseHref ? baseHref.replace(/\/$/, '') + '/' : '/';
  const cleanPath = imageUrl.replace(/^\//, '');
  return `url(${base}${cleanPath})`;
}
