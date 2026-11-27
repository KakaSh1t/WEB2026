import React, { useState } from 'react';

export type Route = 'home' | 'hooks' | 'counter' | 'about';

interface RouterContextType {
  currentRoute: Route;
  navigate: (route: Route) => void;
}

const RouterContext = React.createContext<RouterContextType | undefined>(undefined);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRoute, setCurrentRoute] = useState<Route>('home');

  const navigate = (route: Route) => {
    setCurrentRoute(route);

    window.history.pushState({}, '', `#${route}`);
  };

  React.useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash.slice(1) as Route;
      if (hash && ['home', 'hooks', 'counter', 'about'].includes(hash)) {
        setCurrentRoute(hash);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <RouterContext.Provider value={{ currentRoute, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};

export const useRouter = () => {
  const context = React.useContext(RouterContext);
  if (context === undefined) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
};
