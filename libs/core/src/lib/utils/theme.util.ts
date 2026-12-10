import {
  RemoteThemeConfig,
  ThemeAssets,
  ThemeDefinition,
  ThemeId,
} from '../models/theme.model';

export function isRemoteThemeConfig(candidate: unknown): candidate is RemoteThemeConfig {
  return typeof candidate === 'object' && candidate !== null && !Array.isArray(candidate);
}

export function mergeThemeDefinitions(
  baseThemes: readonly ThemeDefinition[],
  incomingThemes: readonly ThemeDefinition[]
): ThemeDefinition[] {
  const mergedThemes = [...baseThemes];

  for (const incomingTheme of incomingThemes) {
    if (!incomingTheme?.id) continue;

    const existingIndex = mergedThemes.findIndex(
      (existingTheme) => existingTheme.id === incomingTheme.id
    );

    if (existingIndex === -1) {
      mergedThemes.push(incomingTheme);
      continue;
    }

    const existingTheme = mergedThemes[existingIndex];
    mergedThemes[existingIndex] = {
      ...existingTheme,
      ...incomingTheme,
      assets: {
        ...(existingTheme.assets ?? {}),
        ...(incomingTheme.assets ?? {}),
      },
    };
  }

  return mergedThemes;
}

export function mergeThemeAssets(
  currentThemes: readonly ThemeDefinition[],
  targetThemeId: ThemeId,
  incomingAssets: Partial<ThemeAssets>
): ThemeDefinition[] {
  const existingIndex = currentThemes.findIndex(
    (definition) => definition.id === targetThemeId
  );

  if (existingIndex === -1) {
    return [
      ...currentThemes,
      {
        id: targetThemeId,
        name: targetThemeId,
        assets: { ...incomingAssets },
      },
    ];
  }

  const updatedThemes = [...currentThemes];
  const targetDefinition = updatedThemes[existingIndex];
  updatedThemes[existingIndex] = {
    ...targetDefinition,
    assets: {
      ...(targetDefinition.assets ?? {}),
      ...incomingAssets,
    },
  };
  return updatedThemes;
}
