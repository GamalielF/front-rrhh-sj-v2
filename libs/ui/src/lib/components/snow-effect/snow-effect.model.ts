export interface SnowConfig {
  flakeCount: number;
  minRadius: number;
  maxRadius: number;
  minSpeed: number;
  maxSpeed: number;
  wind: number;
  opacity: number;
  color: string;
  interactive: boolean;
  interactionRadius: number;
  interactionStrength: number;
}

export interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  vx: number;
  vy: number;
  opacity: number;
  swayPhase: number;
  swaySpeed: number;
}

export interface SnowPointerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

export const DEFAULT_SNOW_CONFIG: SnowConfig = {
  flakeCount: 190,
  minRadius: 1.2,
  maxRadius: 4.5,
  minSpeed: 0.65,
  maxSpeed: 2.2,
  wind: 0.25,
  opacity: 0.88,
  color: '#ffffff',
  interactive: true,
  interactionRadius: 140,
  interactionStrength: 1.8,
};
