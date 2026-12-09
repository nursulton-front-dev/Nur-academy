import { useEffect, type RefObject } from 'react';

/**
 * Closes a popover/drawer on Escape or on a pointer press outside `containerRef`.
 * Focus returns to `returnFocusRef` after an Escape close, so keyboard users
 * land back on the control that opened it.
 */
export function useDismissable(
  open: boolean,
  onClose: () => void,
  containerRef: RefObject<HTMLElement | null>,
  returnFocusRef?: RefObject<HTMLElement | null>
): void {
  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      onClose();
      returnFocusRef?.current?.focus();
    };

    const handlePointer = (event: PointerEvent) => {
      const container = containerRef.current;
      if (container && !container.contains(event.target as Node)) onClose();
    };

    document.addEventListener('keydown', handleKey);
    document.addEventListener('pointerdown', handlePointer);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('pointerdown', handlePointer);
    };
  }, [open, onClose, containerRef, returnFocusRef]);
}
