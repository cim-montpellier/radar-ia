import { useEffect } from 'react';

interface ShortcutHandlers {
  onOpenPalette: () => void;
  onFocusSearch: () => void;
  onSetGrid: () => void;
  onSetList: () => void;
  onToggleTheme: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  return target.isContentEditable;
}

/**
 * Global keyboard shortcuts matching the directory legend:
 * Cmd/Ctrl+K (palette), / (focus search), g (grid), l (list), t (theme).
 */
export function useShortcuts({
  onOpenPalette,
  onFocusSearch,
  onSetGrid,
  onSetList,
  onToggleTheme,
}: ShortcutHandlers) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenPalette();
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;

      switch (event.key.toLowerCase()) {
        case '/':
          event.preventDefault();
          onFocusSearch();
          break;
        case 'g':
          onSetGrid();
          break;
        case 'l':
          onSetList();
          break;
        case 't':
          onToggleTheme();
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onOpenPalette, onFocusSearch, onSetGrid, onSetList, onToggleTheme]);
}
