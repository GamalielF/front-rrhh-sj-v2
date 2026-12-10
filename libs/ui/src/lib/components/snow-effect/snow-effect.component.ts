import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  Optional,
  PLATFORM_ID,
  SimpleChanges,
  ViewChild,
  inject,
} from '@angular/core';
import { APP_BASE_HREF, CommonModule, isPlatformBrowser } from '@angular/common';
import {
  DEFAULT_SNOW_CONFIG,
  SnowConfig,
  SnowPointerState,
  Snowflake,
} from './snow-effect.model';
import {
  applyPointerImpulse,
  createSnowflake,
  resolveBackgroundImageUrl,
  stepSnowflake,
} from './snow-effect.util';

@Component({
  selector: 'ui-snow-effect',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './snow-effect.component.html',
  styleUrls: ['./snow-effect.component.css'],
})
export class SnowEffectComponent implements AfterViewInit, OnChanges, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('snowCanvas', { static: true }) snowCanvas!: ElementRef<HTMLCanvasElement>;

  @Input() imageUrl = '';
  @Input() config: Partial<SnowConfig> = {};

  private currentConfig: SnowConfig = { ...DEFAULT_SNOW_CONFIG };
  private flakes: Snowflake[] = [];
  private animationFrameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private canvasWidth = 0;
  private canvasHeight = 0;
  private readonly pointer: SnowPointerState = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    active: false,
  };
  private readonly listenerController = new AbortController();

  constructor(
    @Optional() @Inject(APP_BASE_HREF) private baseHref: string | null
  ) {}

  get resolvedImageUrl(): string {
    return resolveBackgroundImageUrl(this.imageUrl, this.baseHref);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config']) {
      this.currentConfig = { ...DEFAULT_SNOW_CONFIG, ...this.config };
      if (this.canvasWidth > 0 && this.canvasHeight > 0) {
        this.resetFlakes();
      }
    }
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.currentConfig = { ...DEFAULT_SNOW_CONFIG, ...this.config };
    this.syncCanvasSize();
    this.observeResize();
    this.bindPointerListeners();
    this.startAnimation();
  }

  ngOnDestroy(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.listenerController.abort();
  }

  private bindPointerListeners(): void {
    const { signal } = this.listenerController;

    window.addEventListener(
      'pointermove',
      (event: PointerEvent) => {
        if (!this.currentConfig.interactive) {
          return;
        }
        const rect = this.snowCanvas.nativeElement.getBoundingClientRect();
        const nextX = event.clientX - rect.left;
        const nextY = event.clientY - rect.top;

        this.pointer.vx = this.pointer.active ? nextX - this.pointer.x : 0;
        this.pointer.vy = this.pointer.active ? nextY - this.pointer.y : 0;
        this.pointer.x = nextX;
        this.pointer.y = nextY;
        this.pointer.active = true;
      },
      { passive: true, signal }
    );

    window.addEventListener(
      'pointerdown',
      (event: PointerEvent) => {
        if (!this.currentConfig.interactive) {
          return;
        }
        const rect = this.snowCanvas.nativeElement.getBoundingClientRect();
        const originX = event.clientX - rect.left;
        const originY = event.clientY - rect.top;

        applyPointerImpulse(
          this.flakes,
          originX,
          originY,
          this.currentConfig.interactionRadius * 1.25,
          this.currentConfig.interactionStrength * 3.2
        );
      },
      { passive: true, signal }
    );

    document.addEventListener(
      'pointerleave',
      () => {
        this.pointer.active = false;
        this.pointer.vx = 0;
        this.pointer.vy = 0;
      },
      { passive: true, signal }
    );
  }

  private observeResize(): void {
    const canvas = this.snowCanvas.nativeElement;
    const parent = canvas.parentElement;
    if (!parent || typeof ResizeObserver === 'undefined') {
      return;
    }

    this.resizeObserver = new ResizeObserver(() => {
      this.syncCanvasSize();
    });
    this.resizeObserver.observe(parent);
  }

  private syncCanvasSize(): void {
    const canvas = this.snowCanvas.nativeElement;
    const rect = canvas.parentElement?.getBoundingClientRect();
    const width = Math.max(Math.floor(rect?.width ?? window.innerWidth), 1);
    const height = Math.max(Math.floor(rect?.height ?? window.innerHeight), 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvasWidth = width;
    this.canvasHeight = height;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (this.flakes.length === 0) {
      this.resetFlakes();
    }
  }

  private resetFlakes(): void {
    this.flakes = Array.from({ length: this.currentConfig.flakeCount }, () =>
      createSnowflake(this.canvasWidth, this.canvasHeight, this.currentConfig, false)
    );
  }

  private startAnimation(): void {
    const canvas = this.snowCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const render = (): void => {
      ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
      ctx.fillStyle = this.currentConfig.color;

      for (const flake of this.flakes) {
        stepSnowflake(flake, this.canvasWidth, this.canvasHeight, this.currentConfig, this.pointer);
        ctx.globalAlpha = flake.opacity;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      this.pointer.vx *= 0.85;
      this.pointer.vy *= 0.85;
      ctx.globalAlpha = 1;
      this.animationFrameId = requestAnimationFrame(render);
    };

    this.animationFrameId = requestAnimationFrame(render);
  }
}
