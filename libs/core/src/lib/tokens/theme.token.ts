import { APP_INITIALIZER, InjectionToken, Provider } from '@angular/core';
import { ThemeAssets, ThemeConfig, ThemeDefinition } from '../models/theme.model';
import { ThemeService } from '../services/theme.service';

export const DEFAULT_LUMEN_THEME_ASSETS: ThemeAssets = {
  logoSrc: 'assets/lumen/img/logo-blue.png',
  logoInverseSrc: 'assets/lumen/img/logo-white.png',
  logoCompactSrc: 'assets/lumen/img/logo-compact-white.png',
  backgroundImage: '/assets/lumen/img/sanjose-bg.jpg',
  backgroundEffect: 'ripple',
};

export const DEFAULT_LUMEN_THEMES: readonly ThemeDefinition[] = [
  {
    id: 'default',
    name: 'Legacy',
    description: 'Initial theme',
    assets: { ...DEFAULT_LUMEN_THEME_ASSETS },
  },
  {
    id: 'refined',
    name: 'Refined',
    description: 'Refined modern theme',
    assets: { ...DEFAULT_LUMEN_THEME_ASSETS },
  },
  {
    id: 'christmas',
    name: 'Navidad',
    description: 'Festive Christmas theme with snow effect',
    assets: {
      ...DEFAULT_LUMEN_THEME_ASSETS,
      logoSrc: 'assets/lumen/themes/christmas/logo.png',
      logoInverseSrc: 'assets/lumen/themes/christmas/logo-white.png',
      logoCompactSrc: 'assets/lumen/themes/christmas/logo-compact-white.png',
      backgroundEffect: 'snow',
    },
  },
];

export const DEFAULT_LUMEN_THEME_CONFIG: Required<ThemeConfig> = {
  theme: 'default',
  storageKey: 'lumen-theme',
  themes: [...DEFAULT_LUMEN_THEMES],
  remoteUrl: '',
  remoteTimeoutMs: 3000,
};

export const LUMEN_THEME_CONFIG = new InjectionToken<ThemeConfig>('LUMEN_THEME_CONFIG', {
  providedIn: 'root',
  factory: () => ({ ...DEFAULT_LUMEN_THEME_CONFIG }),
});

export function provideTheme(config?: Partial<ThemeConfig>): Provider[] {
  return [
    {
      provide: LUMEN_THEME_CONFIG,
      useValue: { ...DEFAULT_LUMEN_THEME_CONFIG, ...(config || {}) },
    },
    ThemeService,
    {
      provide: APP_INITIALIZER,
      multi: true,
      useFactory: (themeService: ThemeService) => () => themeService.init(),
      deps: [ThemeService],
    },
  ];
}
