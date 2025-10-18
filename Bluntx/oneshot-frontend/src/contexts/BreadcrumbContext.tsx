import React, { createContext, useContext, useState, ReactNode } from 'react';

interface BreadcrumbItem {
  label: string;
  path: string;
  icon?: ReactNode;
}

interface BreadcrumbContextType {
  customBreadcrumbs: BreadcrumbItem[] | null;
  setCustomBreadcrumbs: (breadcrumbs: BreadcrumbItem[] | null) => void;
  clearCustomBreadcrumbs: () => void;
}

const BreadcrumbContext = createContext<BreadcrumbContextType>({
  customBreadcrumbs: null,
  setCustomBreadcrumbs: () => {},
  clearCustomBreadcrumbs: () => {},
});

export const BreadcrumbProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [customBreadcrumbs, setCustomBreadcrumbs] = useState<BreadcrumbItem[] | null>(null);

  const clearCustomBreadcrumbs = () => {
    setCustomBreadcrumbs(null);
  };

  return (
    <BreadcrumbContext.Provider value={{
      customBreadcrumbs,
      setCustomBreadcrumbs,
      clearCustomBreadcrumbs
    }}>
      {children}
    </BreadcrumbContext.Provider>
  );
};

export const useBreadcrumb = () => useContext(BreadcrumbContext);
