import { useEffect, useCallback } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
  action: () => void;
  description: string;
}

export const useKeyboardShortcuts = (shortcuts: KeyboardShortcut[]) => {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in inputs
    const target = event.target as HTMLElement;
    if (
      target.tagName === 'INPUT' || 
      target.tagName === 'TEXTAREA' || 
      target.contentEditable === 'true'
    ) {
      return;
    }

    const matchingShortcut = shortcuts.find(shortcut => {
      return (
        shortcut.key.toLowerCase() === event.key.toLowerCase() &&
        !!shortcut.ctrlKey === event.ctrlKey &&
        !!shortcut.altKey === event.altKey &&
        !!shortcut.shiftKey === event.shiftKey &&
        !!shortcut.metaKey === event.metaKey
      );
    });

    if (matchingShortcut) {
      event.preventDefault();
      matchingShortcut.action();
    }
  }, [shortcuts]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};

// Common keyboard shortcuts
export const createCommonShortcuts = ({
  onGenerate,
  onRegenerate,
  onExportPng,
  onExportSvg,
  onFocusInput,
  onClearInput,
}: {
  onGenerate?: () => void;
  onRegenerate?: () => void;
  onExportPng?: () => void;
  onExportSvg?: () => void;
  onFocusInput?: () => void;
  onClearInput?: () => void;
}): KeyboardShortcut[] => {
  const shortcuts: KeyboardShortcut[] = [];

  if (onGenerate) {
    shortcuts.push({
      key: 'Enter',
      ctrlKey: true,
      action: onGenerate,
      description: 'Generate chart (Ctrl+Enter)'
    });
  }

  if (onRegenerate) {
    shortcuts.push({
      key: 'r',
      ctrlKey: true,
      action: onRegenerate,
      description: 'Regenerate chart (Ctrl+R)'
    });
  }

  if (onExportPng) {
    shortcuts.push({
      key: 'p',
      ctrlKey: true,
      action: onExportPng,
      description: 'Export as PNG (Ctrl+P)'
    });
  }

  if (onExportSvg) {
    shortcuts.push({
      key: 's',
      ctrlKey: true,
      action: onExportSvg,
      description: 'Export as SVG (Ctrl+S)'
    });
  }

  if (onFocusInput) {
    shortcuts.push({
      key: '/',
      action: onFocusInput,
      description: 'Focus input field (/)'
    });
  }

  if (onClearInput) {
    shortcuts.push({
      key: 'Escape',
      action: onClearInput,
      description: 'Clear input (Esc)'
    });
  }

  return shortcuts;
};

// Helper to show keyboard shortcuts
export const formatShortcut = (shortcut: KeyboardShortcut): string => {
  const parts: string[] = [];
  
  if (shortcut.ctrlKey) parts.push('Ctrl');
  if (shortcut.altKey) parts.push('Alt');
  if (shortcut.shiftKey) parts.push('Shift');
  if (shortcut.metaKey) parts.push('Cmd');
  
  parts.push(shortcut.key.toUpperCase());
  
  return parts.join(' + ');
};
