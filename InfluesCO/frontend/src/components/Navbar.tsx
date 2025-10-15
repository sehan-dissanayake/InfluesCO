import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu as MenuIcon,
  LayoutDashboard,
  User,
  LogOut,
  Sun,
  Moon,
  Search,
  BarChart3,
  CreditCard,
  Heart,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu';
import { cn } from '@/lib/utils';

// Navigation item interface for type safety
interface NavItem {
  title: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  description?: string;
  badge?: string;
}

// Brand navigation items
const brandNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/brand/dashboard",
    icon: LayoutDashboard,
    description: "Overview of your campaigns and analytics",
  },
  {
    title: "Search",
    href: "/brand/search-influencer",
    icon: Search,
    description: "Find the perfect influencers for your brand",
  },
  {
    title: "Saved",
    href: "/brand/saved-influencers",
    icon: Heart,
    description: "Your saved influencers and favorites",
  },
  {
    title: "Analytics",
    href: "/brand/analyze-channel",
    icon: BarChart3,
    description: "Deep dive into channel performance metrics",
  },
  {
    title: "Billing",
    href: "/brand/my-plan",
    icon: CreditCard,
    description: "Manage your subscription and payments",
  },
];

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useThemeContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  
  const isHomePage = location.pathname === '/';

  // Enhanced scroll handling with compact mode
  useEffect(() => {
    if (!isHomePage) {
      setScrollProgress(1);
      setIsScrolled(true);
      return;
    }

    const handleScroll = () => {
      const heroHeight = window.innerHeight;
      const scrollY = window.scrollY;
      
      // Calculate progress: 0 at top, 1 when fully scrolled past hero
      const progress = Math.min(scrollY / heroHeight, 1);
      setScrollProgress(progress);
      setIsScrolled(scrollY > 100);
    };

    handleScroll(); // Initial check
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  // Enhanced responsive handling
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024); // Changed to lg breakpoint
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Check if current path matches navigation item
  const isActivePath = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <>
      {/* Skip Navigation Link for Accessibility */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-[100] px-4 py-2 bg-primary text-primary-foreground rounded-md font-medium transition-all duration-200"
      >
        Skip to main content
      </a>

      <nav 
        ref={navRef}
        className={cn(
          "relative z-50 transition-all duration-500 ease-out",
          isHomePage ? 'fixed' : 'sticky',
          "top-0 left-0 right-0",
          (isScrolled && isHomePage) || !isHomePage ? 'py-2' : 'py-3'
        )}
        style={{
          opacity: isHomePage ? Math.max(scrollProgress, 0.1) : 1,
          transform: isHomePage ? `translateY(${scrollProgress < 0.1 ? '-100%' : '0'})` : 'none',
          pointerEvents: isHomePage && scrollProgress < 0.1 ? 'none' : 'auto',
          background: theme === 'dark'
            ? `linear-gradient(135deg, 
                rgba(15,15,30,${(isScrolled && isHomePage) || !isHomePage ? '0.98' : '0.95'}) 0%, 
                rgba(25,25,45,${(isScrolled && isHomePage) || !isHomePage ? '0.95' : '0.9'}) 100%)`
            : `linear-gradient(135deg, 
                rgba(255,255,255,${(isScrolled && isHomePage) || !isHomePage ? '0.99' : '0.98'}) 0%, 
                rgba(248,251,255,${(isScrolled && isHomePage) || !isHomePage ? '0.98' : '0.95'}) 100%)`,
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderBottom: theme === 'dark' 
            ? '1px solid rgba(255,255,255,0.12)' 
            : '1px solid rgba(0,0,0,0.08)',
          boxShadow: theme === 'dark'
            ? `0 ${(isScrolled && isHomePage) || !isHomePage ? '4px' : '8px'} 32px rgba(0,0,0,0.3), 0 ${(isScrolled && isHomePage) || !isHomePage ? '1px' : '2px'} 8px rgba(0,0,0,0.15)`
            : `0 ${(isScrolled && isHomePage) || !isHomePage ? '4px' : '8px'} 32px rgba(0,0,0,0.08), 0 ${(isScrolled && isHomePage) || !isHomePage ? '1px' : '2px'} 8px rgba(0,0,0,0.04)`,
        }}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className={cn(
            "flex items-center justify-between",
            (isScrolled && isHomePage) || !isHomePage ? 'min-h-[56px]' : 'min-h-[64px]'
          )}>
            {/* Logo Section - Enhanced */}
            <Link
              to="/"
              className="group flex items-center flex-shrink-0 mr-auto lg:mr-12 no-underline transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 rounded-lg"
              aria-label="InfluesCO Home"
            >
              <div className="relative">
                <img
                  src="/images/influesco-logo.png"
                  alt="InfluesCO"
                  className={cn(
                    "object-contain transition-all duration-300",
                    (isScrolled && isHomePage) || !isHomePage ? 'h-9' : 'h-10'
                  )}
                  style={{
                    filter: theme === 'dark' 
                      ? 'brightness(1.5) contrast(1.2) drop-shadow(0 0 20px rgba(139, 181, 255, 0.8))' 
                      : 'drop-shadow(0 0 12px rgba(0, 98, 255, 0.3))'
                  }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const textElement = e.currentTarget.nextElementSibling as HTMLElement;
                    if (textElement) {
                      textElement.style.display = 'block';
                    }
                  }}
                />
                <span
                  className="text-3xl font-extrabold hidden"
                  style={{
                    background: theme === 'dark'
                      ? 'linear-gradient(135deg, #8BB5FF 0%, #5B8DEF 50%, #0062FF 100%)'
                      : 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 50%, #8BB5FF 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    letterSpacing: '-1px',
                  }}
                >
                  InfluesCO
                </span>
                {/* Subtle glow effect on hover */}
                <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary/20 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
              </div>
            </Link>

            {/* Desktop Navigation - World Class */}
            {!isMobile && (
              <>
                {/* Primary Navigation */}
                {user?.role === 'brand' && (
                  <NavigationMenu className="flex-1 max-w-none flex justify-center">
                    <NavigationMenuList className="space-x-1">
                      {brandNavItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = isActivePath(item.href);
                        
                        return (
                          <NavigationMenuItem key={item.href}>
                            <NavigationMenuLink asChild>
                              <Link
                                to={item.href}
                                className={cn(
                                  "group relative flex items-center gap-2 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2",
                                  isActive
                                    ? "bg-primary/10 text-primary shadow-sm"
                                    : "text-foreground hover:bg-accent/50 hover:text-accent-foreground"
                                )}
                                style={{
                                  color: isActive 
                                    ? (theme === 'dark' ? '#8BB5FF' : '#0062FF')
                                    : undefined
                                }}
                              >
                                {Icon && (
                                  <Icon 
                                    className={cn(
                                      "w-4 h-4 transition-all duration-300",
                                      isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                                    )} 
                                  />
                                )}
                                <span className="relative">
                                  {item.title}
                                  {item.badge && (
                                    <Badge 
                                      variant="secondary" 
                                      className="ml-2 px-1.5 py-0.5 text-xs"
                                    >
                                      {item.badge}
                                    </Badge>
                                  )}
                                </span>
                                
                                {/* Active indicator */}
                                {isActive && (
                                  <div 
                                    className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full transition-all duration-300"
                                    style={{
                                      background: theme === 'dark' 
                                        ? 'linear-gradient(90deg, transparent 0%, #5B8DEF 50%, transparent 100%)'
                                        : 'linear-gradient(90deg, transparent 0%, #0062FF 50%, transparent 100%)',
                                    }}
                                  />
                                )}
                                
                                {/* Hover indicator */}
                                <div 
                                  className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-0 rounded-full transition-all duration-300 group-hover:w-6 opacity-0 group-hover:opacity-100"
                                  style={{
                                    background: theme === 'dark' 
                                      ? 'linear-gradient(90deg, transparent 0%, #8BB5FF 50%, transparent 100%)'
                                      : 'linear-gradient(90deg, transparent 0%, #0062FF 50%, transparent 100%)',
                                  }}
                                />
                              </Link>
                            </NavigationMenuLink>
                          </NavigationMenuItem>
                        );
                      })}
                    </NavigationMenuList>
                  </NavigationMenu>
                )}
                
                {/* User Actions - Premium Design */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  {user ? (
                    <>
                      {/* Welcome Message */}
                      <div
                        className="hidden xl:flex items-center px-3 py-2 rounded-lg font-medium text-sm transition-all duration-300"
                        style={{
                          background: theme === 'dark'
                            ? 'linear-gradient(135deg, rgba(139,181,255,0.1) 0%, rgba(91,141,239,0.15) 100%)'
                            : 'linear-gradient(135deg, rgba(0,98,255,0.06) 0%, rgba(91,141,239,0.1) 100%)',
                          color: theme === 'dark' ? '#A9B5E0' : '#5D6785',
                        }}
                      >
                        Welcome back, <span className="font-semibold ml-1">{user.full_name.split(' ')[0]}</span>
                      </div>


                      {/* Theme Toggle - Enhanced */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleTheme}
                        className="h-10 w-10 rounded-lg transition-all duration-300 hover:scale-105 hover:bg-accent/50"
                        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                      >
                        {theme === 'dark' ? (
                          <Sun className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
                        ) : (
                          <Moon className="h-4 w-4 transition-transform duration-300 hover:-rotate-12" />
                        )}
                      </Button>

                      {/* Profile Dropdown - World Class */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className="relative h-10 w-10 rounded-lg p-0 transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-primary/20 focus:ring-offset-2"
                            aria-label="User menu"
                          >
                            <Avatar 
                              className="h-10 w-10 border-2 transition-all duration-300"
                              style={{
                                background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                                borderColor: theme === 'dark' 
                                  ? 'rgba(255,255,255,0.2)' 
                                  : 'rgba(255,255,255,0.8)',
                                boxShadow: theme === 'dark'
                                  ? '0 8px 25px rgba(91,141,239,0.4)'
                                  : '0 8px 25px rgba(0,98,255,0.3)',
                              }}
                            >
                              <AvatarFallback className="font-bold text-white text-sm">
                                {user.full_name.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            
                            {/* Online status indicator */}
                            <div 
                              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 transition-all duration-300"
                              style={{
                                background: '#10B981',
                                borderColor: theme === 'dark' ? '#1F2937' : '#FFFFFF'
                              }}
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        
                        <DropdownMenuContent 
                          className="w-80 p-0 overflow-hidden"
                          align="end"
                          sideOffset={8}
                          style={{
                            background: theme === 'dark'
                              ? 'linear-gradient(145deg, rgba(15,15,30,0.98) 0%, rgba(25,25,45,0.95) 100%)'
                              : 'linear-gradient(145deg, rgba(255,255,255,0.99) 0%, rgba(248,251,255,0.98) 100%)',
                            backdropFilter: 'blur(20px)',
                            boxShadow: theme === 'dark'
                              ? '0 25px 80px rgba(0,0,0,0.5), 0 10px 30px rgba(0,0,0,0.3)'
                              : '0 25px 80px rgba(0,0,0,0.15), 0 10px 30px rgba(0,0,0,0.08)',
                            border: '1px solid',
                            borderColor: theme === 'dark' 
                              ? 'rgba(255,255,255,0.12)' 
                              : 'rgba(0,0,0,0.08)',
                          }}
                        >
                          {/* Profile Header */}
                          <div className="p-6 border-b border-border/50">
                            <div className="flex items-center gap-4">
                              <Avatar 
                                className="h-16 w-16 border-2"
                                style={{
                                  background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                                  borderColor: theme === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.8)',
                                }}
                              >
                                <AvatarFallback className="font-bold text-white text-lg">
                                  {user.full_name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-lg truncate">{user.full_name}</h3>
                                <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                                <Badge 
                                  className="mt-2 font-semibold"
                                  style={{
                                    background: theme === 'dark'
                                      ? 'linear-gradient(135deg, rgba(139,181,255,0.2) 0%, rgba(91,141,239,0.25) 100%)'
                                      : 'linear-gradient(135deg, rgba(0,98,255,0.1) 0%, rgba(91,141,239,0.15) 100%)',
                                    color: theme === 'dark' ? '#8BB5FF' : '#0062FF',
                                  }}
                                >
                                  {user.role.toUpperCase()}
                                </Badge>
                              </div>
                            </div>
                          </div>

                          {/* Menu Items */}
                          <div className="p-2">
                            <DropdownMenuItem 
                              onClick={() => navigate('/profile')}
                              className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-accent/50"
                            >
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">Profile</span>
                            </DropdownMenuItem>

                            <DropdownMenuSeparator className="my-2" />

                            <DropdownMenuItem 
                              onClick={handleLogout}
                              className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-destructive/10 text-destructive"
                            >
                              <LogOut className="h-4 w-4" />
                              <span className="font-medium">Sign Out</span>
                            </DropdownMenuItem>
                          </div>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </>
                  ) : (
                    <>
                      {/* Guest Actions */}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleTheme}
                        className="h-10 w-10 rounded-lg transition-all duration-300 hover:scale-105 hover:bg-accent/50"
                        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                      >
                        {theme === 'dark' ? (
                          <Sun className="h-4 w-4 transition-transform duration-300 hover:rotate-12" />
                        ) : (
                          <Moon className="h-4 w-4 transition-transform duration-300 hover:-rotate-12" />
                        )}
                      </Button>

                      <Button
                        asChild
                        variant="outline"
                        className="px-6 py-2 rounded-lg font-medium text-sm border-2 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                        style={{
                          borderColor: theme === 'dark' 
                            ? 'rgba(139,181,255,0.4)' 
                            : 'rgba(0,98,255,0.3)',
                          color: theme === 'dark' ? '#8BB5FF' : '#0062FF',
                        }}
                      >
                        <Link to="/brand/login">Sign In</Link>
                      </Button>

                      <Button
                        asChild
                        className="px-6 py-2 rounded-lg font-semibold text-sm transition-all duration-300 hover:scale-105 hover:shadow-xl"
                        style={{
                          background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                          boxShadow: '0 8px 25px rgba(0, 98, 255, 0.3)',
                        }}
                      >
                        <Link to="/brand/register">Get Started</Link>
                      </Button>
                    </>
                  )}
                </div>
              </>
            )}

            {/* Mobile Menu Button - Enhanced */}
            {isMobile && (
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 rounded-lg transition-all duration-300 hover:scale-105 hover:bg-accent/50"
                    aria-label="Open navigation menu"
                  >
                    <MenuIcon className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                
                <SheetContent 
                  side="left" 
                  className="w-80 p-0 overflow-y-auto"
                  style={{
                    background: theme === 'dark'
                      ? 'linear-gradient(145deg, rgba(15,15,30,0.98) 0%, rgba(25,25,45,0.95) 100%)'
                      : 'linear-gradient(145deg, rgba(255,255,255,0.99) 0%, rgba(248,251,255,0.98) 100%)',
                    backdropFilter: 'blur(20px)',
                    borderRight: '1px solid',
                    borderColor: theme === 'dark' 
                      ? 'rgba(255,255,255,0.12)' 
                      : 'rgba(0,0,0,0.08)',
                  }}
                >
                  <SheetHeader className="p-6 pb-4">
                    <SheetTitle className="flex items-center gap-3">
                      <img
                        src="/images/influesco-logo.png"
                        alt="InfluesCO"
                        className="h-10 object-contain"
                        style={{
                          filter: theme === 'dark' 
                            ? 'brightness(1.5) contrast(1.2) drop-shadow(0 0 16px rgba(139, 181, 255, 0.8))' 
                            : 'drop-shadow(0 0 8px rgba(0, 98, 255, 0.3))'
                        }}
                      />
                      <span className="text-xl font-bold">InfluesCO</span>
                    </SheetTitle>
                  </SheetHeader>

                  <div className="px-6 space-y-6">
                    {/* User Info */}
                    {user && (
                      <div className="flex items-center gap-3 p-4 rounded-lg" style={{
                        background: theme === 'dark'
                          ? 'rgba(139,181,255,0.1)'
                          : 'rgba(0,98,255,0.06)'
                      }}>
                        <Avatar 
                          className="h-12 w-12"
                          style={{
                            background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                          }}
                        >
                          <AvatarFallback className="font-bold text-white">
                            {user.full_name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{user.full_name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    )}

                    {/* Navigation Items */}
                    {user?.role === 'brand' && (
                      <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-2">
                          Navigation
                        </h3>
                        {brandNavItems.map((item) => {
                          const Icon = item.icon;
                          const isActive = isActivePath(item.href);
                          
                          return (
                            <Button
                              key={item.href}
                              variant="ghost"
                              onClick={() => {
                                navigate(item.href);
                                setMobileOpen(false);
                              }}
                              className={cn(
                                "w-full justify-start gap-3 px-3 py-3 h-auto font-medium transition-all duration-200",
                                isActive && "bg-primary/10 text-primary"
                              )}
                            >
                              {Icon && <Icon className="h-4 w-4" />}
                              <div className="text-left">
                                <div>{item.title}</div>
                                <div className="text-xs text-muted-foreground">{item.description}</div>
                              </div>
                            </Button>
                          );
                        })}
                      </div>
                    )}

                    {/* User Actions */}
                    {user && (
                      <div className="space-y-2">
                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-2">
                          Account
                        </h3>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            navigate('/profile');
                            setMobileOpen(false);
                          }}
                          className="w-full justify-start gap-3 px-3 py-3 h-auto"
                        >
                          <User className="h-4 w-4" />
                          Profile Settings
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            navigate('/brand/my-plan');
                            setMobileOpen(false);
                          }}
                          className="w-full justify-start gap-3 px-3 py-3 h-auto"
                        >
                          <CreditCard className="h-4 w-4" />
                          Billing & Plans
                        </Button>
                      </div>
                    )}

                    {/* Theme Toggle */}
                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-2">
                        Appearance
                      </h3>
                      <Button
                        variant="outline"
                        onClick={toggleTheme}
                        className="w-full justify-start gap-3 px-3 py-3 h-auto"
                      >
                        {theme === 'dark' ? (
                          <>
                            <Sun className="h-4 w-4" />
                            Light Mode
                          </>
                        ) : (
                          <>
                            <Moon className="h-4 w-4" />
                            Dark Mode
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Auth Actions */}
                    <div className="pt-4 border-t border-border/50">
                      {user ? (
                        <Button
                          variant="destructive"
                          onClick={() => {
                            handleLogout();
                            setMobileOpen(false);
                          }}
                          className="w-full gap-3 px-3 py-3 h-auto"
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </Button>
                      ) : (
                        <div className="space-y-3">
                          <Button
                            asChild
                            variant="outline"
                            className="w-full"
                          >
                            <Link to="/brand/login" onClick={() => setMobileOpen(false)}>
                              Sign In
                            </Link>
                          </Button>
                          <Button
                            asChild
                            className="w-full"
                            style={{
                              background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                            }}
                          >
                            <Link to="/brand/register" onClick={() => setMobileOpen(false)}>
                              Get Started
                            </Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            )}
          </div>
        </div>
      </nav>
    </>
  );
};