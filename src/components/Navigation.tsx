import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Gift, Users, Settings, Menu, X, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

interface NavigationProps {
  activeSection: 'home' | 'participate' | 'admin';
  onSectionChange: (section: 'home' | 'participate' | 'admin') => void;
}

const Navigation = ({ activeSection, onSectionChange }: NavigationProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleNavClick = (section: 'home' | 'participate' | 'admin') => {
    if (section === 'admin' && !user) {
      navigate('/auth');
      return;
    }
    if (section === 'admin' && !isAdmin) {
      return; // Don't allow non-admin users to access admin
    }
    onSectionChange(section);
    setIsMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    onSectionChange('home');
  };

  const navigationItems = [
    { id: 'home' as const, label: 'Accueil', icon: Gift },
    { id: 'participate' as const, label: 'Participer', icon: Users },
    ...(isAdmin ? [{ id: 'admin' as const, label: 'Admin', icon: Settings }] : []),
  ];

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="bg-gradient-primary p-2 rounded-lg shadow-festive">
              <Gift className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold bg-gradient-hero bg-clip-text text-transparent">
              Ami(e) Inconnu(e)
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              
              return (
                <Button
                  key={item.id}
                  variant={isActive ? "default" : "ghost"}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-2 ${
                    isActive ? "bg-gradient-primary text-primary-foreground shadow-festive" : ""
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Button>
              );
            })}
            
            {/* Auth buttons */}
            <div className="flex items-center gap-2 ml-4">
              {user ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground hidden lg:inline">
                    {user.email}
                  </span>
                  <Button variant="ghost" size="sm" onClick={handleSignOut}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Déconnexion
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" onClick={() => navigate('/auth')}>
                  <User className="h-4 w-4 mr-2" />
                  Connexion
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMobileMenu}
            className="md:hidden"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-border/40">
            <div className="flex flex-col gap-2 pt-4">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                
                return (
                  <Button
                    key={item.id}
                    variant={isActive ? "default" : "ghost"}
                    onClick={() => handleNavClick(item.id)}
                    className={`justify-start gap-2 ${
                      isActive ? "bg-gradient-primary text-primary-foreground shadow-festive" : ""
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                );
              })}
              
              <div className="border-t pt-4 mt-4">
                {user ? (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground px-3">
                      {user.email}
                    </p>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-muted-foreground"
                      onClick={handleSignOut}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Déconnexion
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => navigate('/auth')}
                  >
                    <User className="h-4 w-4 mr-2" />
                    Connexion
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;