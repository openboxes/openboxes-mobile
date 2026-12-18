import { useMemo, useState } from 'react';

type UseSearchButtonProps = {
  onSelect: (value: string) => void;
  // Called synchronously when the search opens, e.g. to cancel a pending scan lookup: the modal leaves the
  // screen focused, so a lookup still in flight could otherwise act on the screen while the search is open.
  onOpen?: () => void;
};

export function useSearchButton({ onSelect, onOpen }: UseSearchButtonProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const searchButtonProps = useMemo(
    () => ({
      onSelect,
      onOpen: () => {
        onOpen?.();
        setIsSearchOpen(true);
      },
      onClose: () => setIsSearchOpen(false)
    }),
    [onSelect, onOpen]
  );

  return {
    isSearchOpen,
    searchButtonProps
  };
}
