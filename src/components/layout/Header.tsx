import React, { useState, useCallback, useRef } from 'react';
import { useNutriStore } from '@/store/useNutriStore';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { useTheme } from '@/components/theme-context';
import { Badge } from '@/components/ui/badge';

const Header: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { theme, setTheme } = useTheme();
  const generatedPantry = useNutriStore(useCallback(state => state.generatedPantry, []));

  const mainNavItems = [
    { name: 'Comparador Productos', href: '/' },
    { name: 'Comparador Platillos', href: '/dishes-comparison' },
    { name: 'Crea tu despensa', href: '/despensa' },
    { name: 'Emprendimientos', href: '/emprendimientos' },
  ];

  const resourcesItems = [
    { name: 'Guía Completa', href: '/guide' },
  ];

  const legalItems = [
    { name: 'Términos de Uso', href: '/terms' },
    { name: 'Política de Privacidad', href: '/privacy' },
    { name: 'Accesibilidad', href: '/accessibility' },
  ];

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const NavItems: React.FC<{ items: { name: string; href: string; }[] }> = ({ items }) => (
    <ul className="flex space-x-6 lg:space-x-8">
      {items.map((item) => (
        <li key={item.name}>
          <Link to={item.href} className="hover:text-header-accent transition-colors duration-300 text-sm md:text-base font-medium hover:scale-105 transform transition-transform px-2 py-1 rounded-md flex items-center gap-2">
            {item.name}
            {item.href === '/despensa' && generatedPantry.length > 0 && (
              <Badge variant="secondary" className="h-4 w-4 p-0 flex items-center justify-center rounded-full text-[10px]">
                {generatedPantry.length}
              </Badge>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <header onKeyDown={(event) => {
      if (event.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        menuButton.current?.focus();
      }
    }} className="bg-header text-header-foreground py-3 md:py-4 shadow-lg border-b border-white/10 sticky top-0 z-50 backdrop-blur-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between min-h-[60px]">
        
        <Link to="/" className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
          <img 
            src="/assets/logo-nutrichilango.png" 
            alt="NutriChilango Logo" 
            className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
            width={40}
            height={40}
            fetchPriority="high"
          />
          <span className="text-lg sm:text-xl md:text-2xl font-bold truncate">NutriChilango</span>
        </Link>

        
        <div className="hidden lg:flex items-center space-x-8 xl:space-x-10 flex-grow justify-center">
          <div className="flex items-center space-x-8">
            <NavItems items={mainNavItems} />
          </div>
          <div className="flex items-center space-x-8">
            <NavItems items={resourcesItems} />
          </div>
        </div>

        
        <div className="hidden lg:flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="flex-shrink-0">
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Cambiar tema</span>
          </Button>
        </div>

        
        <div className="flex lg:hidden items-center space-x-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="flex-shrink-0">
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Cambiar tema</span>
          </Button>
          <Button variant="ghost" size="icon" ref={menuButton} aria-label="Menú de navegación" aria-expanded={isMobileMenuOpen} aria-controls={isMobileMenuOpen ? "mobile-navigation" : undefined} onClick={() => setIsMobileMenuOpen(open => !open)}>
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-white/20 bg-header/95 backdrop-blur-md">
          <div className="container mx-auto px-4 sm:px-6 py-4">
            <nav id="mobile-navigation" aria-label="Navegación móvil" className="space-y-1">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-header-accent uppercase tracking-wider mb-2">Principal</p>
                {mainNavItems.map((item) => (
                  <Link 
                    key={item.name}
                    to={item.href} 
                    className="flex items-center gap-2 py-3 px-4 rounded-lg hover:bg-white/10 hover:text-header-accent transition-all duration-300 text-sm font-medium transform hover:translate-x-1"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.name}
                    {item.href === '/despensa' && generatedPantry.length > 0 && (
                      <Badge variant="secondary" className="h-4 w-4 p-0 flex items-center justify-center rounded-full text-[10px]">
                        {generatedPantry.length}
                      </Badge>
                    )}
                  </Link>
                ))}
              </div>
              <div className="space-y-1 pt-3">
                <p className="text-xs font-semibold text-header-accent uppercase tracking-wider mb-2">Recursos</p>
                {resourcesItems.map((item) => (
                  <Link 
                    key={item.name}
                    to={item.href} 
                    className="block py-3 px-4 rounded-lg hover:bg-white/10 hover:text-header-accent transition-all duration-300 text-sm font-medium transform hover:translate-x-1"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
              <div className="space-y-1 pt-3">
                <p className="text-xs font-semibold text-header-accent uppercase tracking-wider mb-2">Legal</p>
                {legalItems.map((item) => (
                  <Link 
                    key={item.name}
                    to={item.href} 
                    className="block py-3 px-4 rounded-lg hover:bg-white/10 hover:text-header-accent transition-all duration-300 text-sm font-medium transform hover:translate-x-1"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
