import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import {
  RemoteThemeConfig,
  ThemeAssets,
  ThemeBackgroundEffect,
  ThemeDefinition,
  ThemeId,
} from '../models/theme.model';
import {
  DEFAULT_LUMEN_THEME_ASSETS,
  DEFAULT_LUMEN_THEME_CONFIG,
  DEFAULT_LUMEN_THEMES,
  LUMEN_THEME_CONFIG,
} from '../tokens/theme.token';
import {
  isRemoteThemeConfig,
  mergeThemeAssets,
  mergeThemeDefinitions,
} from '../utils/theme.util';

@Injectable()
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly config = inject(LUMEN_THEME_CONFIG);

  readonly theme = signal<ThemeId>(DEFAULT_LUMEN_THEME_CONFIG.theme);
  readonly themes = signal<readonly ThemeDefinition[]>(
    this.config.themes?.length ? this.config.themes : DEFAULT_LUMEN_THEMES
  );
  readonly isRefined = computed(() => this.theme() === 'refined');
  readonly activeTheme = computed<ThemeDefinition | undefined>(() =>
    this.themes().find((definition) => definition.id === this.theme())
  );
  readonly assets = computed<ThemeAssets>(() => ({
    ...DEFAULT_LUMEN_THEME_ASSETS,
    ...(this.activeTheme()?.assets ?? {}),
  }));
  readonly backgroundEffect = computed<ThemeBackgroundEffect>(() => this.assets().backgroundEffect);

  private transitionTimer: ReturnType<typeof setTimeout> | null = null;

  init(): void {
    const fallbackTheme = this.config.theme ?? DEFAULT_LUMEN_THEME_CONFIG.theme;
    const remoteUrl = this.config.remoteUrl?.trim();

    if (remoteUrl) {
      this.applyTheme(fallbackTheme);
      if (isPlatformBrowser(this.platformId)) {
        void this.loadRemoteConfig(remoteUrl);
      }
      return;
    }

    const storedTheme = this.readStoredTheme();
    this.applyTheme(storedTheme ?? fallbackTheme);

    if (isPlatformBrowser(this.platformId)) {
      const storageKey = this.getStorageKey();
      this.document.defaultView?.addEventListener('storage', (event) => {
        if (event.key === storageKey) {
          this.applyTheme(event.newValue ?? fallbackTheme);
        }
      });
    }
  }

  setTheme(theme: ThemeId): void {
    this.triggerThemeTransition();
    this.applyTheme(theme);
    this.writeStoredTheme(theme);
  }

  isTheme(theme: ThemeId): boolean {
    return this.theme() === theme;
  }

  toggleTheme(targetTheme: ThemeId = 'refined'): ThemeId {
    const next = this.theme() === targetTheme ? DEFAULT_LUMEN_THEME_CONFIG.theme : targetTheme;
    this.setTheme(next);
    return next;
  }

  private applyTheme(theme: ThemeId): void {
    this.theme.set(theme);
    if (theme === DEFAULT_LUMEN_THEME_CONFIG.theme) {
      this.document.documentElement.removeAttribute('data-theme');
    } else {
      this.document.documentElement.setAttribute('data-theme', theme);
    }
  }

  private triggerThemeTransition(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const root = this.document.documentElement;
    root.classList.add('lumen-theme-transition');
    if (this.transitionTimer) {
      clearTimeout(this.transitionTimer);
    }
    this.transitionTimer = setTimeout(() => {
      root.classList.remove('lumen-theme-transition');
      this.transitionTimer = null;
    }, 260);
  }

  private getStorageKey(): string {
    return this.config.storageKey ?? DEFAULT_LUMEN_THEME_CONFIG.storageKey;
  }

  private readStoredTheme(): ThemeId | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    return localStorage.getItem(this.getStorageKey());
  }

  private writeStoredTheme(theme: ThemeId): void {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.setItem(this.getStorageKey(), theme);
  }

  private async loadRemoteConfig(remoteUrl: string): Promise<void> {
    const timeoutMs = this.config.remoteTimeoutMs ?? DEFAULT_LUMEN_THEME_CONFIG.remoteTimeoutMs;
    const controller = new AbortController();
    const timeoutId = timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const response = await fetch(remoteUrl, {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) return;

      const payload: unknown = await response.json();
      if (!isRemoteThemeConfig(payload)) return;

      await this.applyRemoteConfig(payload);
    } catch {
      // Keep fallback theme when remote configuration is unreachable or invalid.
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }
  }

  private async applyRemoteConfig(remoteConfig: RemoteThemeConfig): Promise<void> {
    const cssUrl = typeof remoteConfig.cssUrl === 'string' ? remoteConfig.cssUrl.trim() : '';
    if (cssUrl) {
      const cssLoaded = await this.loadRemoteStylesheet(cssUrl);
      if (!cssLoaded) return;
    }

    if (Array.isArray(remoteConfig.themes) && remoteConfig.themes.length > 0) {
      this.themes.update((currentThemes) =>
        mergeThemeDefinitions(currentThemes, remoteConfig.themes!)
      );
    }

    const nextTheme =
      typeof remoteConfig.theme === 'string' && remoteConfig.theme.trim()
        ? remoteConfig.theme.trim()
        : this.theme();

    if (remoteConfig.assets && typeof remoteConfig.assets === 'object') {
      this.themes.update((currentThemes) =>
        mergeThemeAssets(currentThemes, nextTheme, remoteConfig.assets!)
      );
    }

    if (nextTheme !== this.theme() || remoteConfig.assets || cssUrl) {
      this.triggerThemeTransition();
      this.applyTheme(nextTheme);
    }
  }

  private loadRemoteStylesheet(cssUrl: string): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) return Promise.resolve(false);

    const linkId = 'lumen-remote-theme-css';
    const existingLink = this.document.getElementById(linkId) as HTMLLinkElement | null;
    if (existingLink?.getAttribute('data-lumen-css-url') === cssUrl) {
      return Promise.resolve(true);
    }

    const timeoutMs = this.config.remoteTimeoutMs ?? DEFAULT_LUMEN_THEME_CONFIG.remoteTimeoutMs;

    return new Promise<boolean>((resolve) => {
      const linkElement = existingLink ?? this.document.createElement('link');
      const isNewLink = !existingLink;
      let settled = false;

      const finish = (loaded: boolean) => {
        if (settled) return;
        settled = true;
        if (timeoutId) clearTimeout(timeoutId);
        if (!loaded && isNewLink) linkElement.remove();
        resolve(loaded);
      };

      const timeoutId = timeoutMs > 0 ? setTimeout(() => finish(false), timeoutMs) : null;

      linkElement.id = linkId;
      linkElement.rel = 'stylesheet';
      linkElement.setAttribute('data-lumen-css-url', cssUrl);
      linkElement.onload = () => finish(true);
      linkElement.onerror = () => finish(false);
      linkElement.href = cssUrl;

      if (isNewLink) {
        this.document.head.appendChild(linkElement);
      }
    });
  }
}
