export function normalizeUsername(username: string | null | undefined): string {
  return (username ?? '').trim().toLowerCase();
}

export function isCapsLockActive(event: Event): boolean | null {
  if (event instanceof KeyboardEvent || event instanceof MouseEvent) {
    return event.getModifierState('CapsLock');
  }
  return null;
}
