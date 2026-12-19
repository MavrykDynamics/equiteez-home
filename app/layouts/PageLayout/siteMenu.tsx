import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type SiteMenuContextValue = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

const SiteMenuContext = createContext<SiteMenuContextValue | null>(null);

/** Open state of the side menu, shared by the header (burger and menu) and the phone dock. */
export function SiteMenuProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const value = useMemo(() => ({ isOpen, setIsOpen }), [isOpen]);

  return (
    <SiteMenuContext.Provider value={value}>
      {children}
    </SiteMenuContext.Provider>
  );
}

export function useSiteMenu(): SiteMenuContextValue {
  const context = useContext(SiteMenuContext);

  if (!context) {
    throw new Error("useSiteMenu must be used inside PageLayout.");
  }

  return context;
}
