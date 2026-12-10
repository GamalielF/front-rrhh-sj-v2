export type BuiltinThemeId = 'default' | 'refined' | 'christmas';

export type ThemeId = BuiltinThemeId | (string & {});

export type ThemeBackgroundEffect = 'ripple' | 'snow' | 'none';

export interface ThemeAssets {
  logoSrc: string;
  logoInverseSrc: string;
  logoCompactSrc: string;
  backgroundImage: string;
  backgroundEffect: ThemeBackgroundEffect;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description?: string;
  assets?: Partial<ThemeAssets>;
}

export interface RemoteThemeConfig {
  theme?: ThemeId;
  cssUrl?: string;
  themes?: ThemeDefinition[];
  assets?: Partial<ThemeAssets>;
}

export interface ThemeConfig {
  theme?: ThemeId;
  storageKey?: string;
  themes?: ThemeDefinition[];
  remoteUrl?: string;
  remoteTimeoutMs?: number;
}
