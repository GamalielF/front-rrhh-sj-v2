import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  EnvironmentProviders,
  PLATFORM_ID,
  inject,
  provideAppInitializer,
} from '@angular/core';

export function provideDisableContextMenu(): EnvironmentProviders {
  return provideAppInitializer(() => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }

    const documentRef = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    const onContextMenu = (mouseEvent: MouseEvent): void => mouseEvent.preventDefault();

    documentRef.addEventListener('contextmenu', onContextMenu);
    destroyRef.onDestroy(() => {
      documentRef.removeEventListener('contextmenu', onContextMenu);
    });
  });
}
