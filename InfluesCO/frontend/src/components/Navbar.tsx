import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu as MenuIcon,
  LayoutDashboard,
  User,
  LogOut,
  ShieldCheck,
  Sun,
  Moon,
  Mail,
  Search,
  BarChart3,
  CreditCard,
  Home,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '../contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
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
} from '@/components/ui/sheet';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useThemeContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  
  const isHomePage = location.pathname === '/';

  // Handle scroll for navbar visibility on home page
  useEffect(() => {
    if (!isHomePage) {
      setScrollProgress(1);
      return;
    }

    const handleScroll = () => {
      const heroHeight = window.innerHeight;
      const scrollY = window.scrollY;
      
      // Calculate progress: 0 at top, 1 when fully scrolled past hero
      const progress = Math.min(scrollY / heroHeight, 1);
      setScrollProgress(progress);
    };

    handleScroll(); // Initial check
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  // Handle responsive breakpoints
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const menuItems = user ? [
    ...(user.role === 'brand' ? [
      { text: 'Home', icon: Home, onClick: () => navigate('/brand/dashboard') },
      { text: 'Search Influencer', icon: Search, onClick: () => navigate('/brand/search-influencer') },
      { text: 'Analyze Channel', icon: BarChart3, onClick: () => navigate('/brand/analyze-channel') },
      { text: 'My Plan', icon: CreditCard, onClick: () => navigate('/brand/my-plan') },
      { text: 'Profile', icon: User, onClick: () => navigate('/profile') },
    ] : [
      { text: 'Profile', icon: User, onClick: () => navigate('/profile') },
      ...(user.role === 'admin' ? [{ text: 'Admin Panel', icon: ShieldCheck, onClick: () => navigate('/admin/dashboard') }] : []),
    ]),
    { text: 'Logout', icon: LogOut, onClick: handleLogout },
  ] : [
    { text: 'Brand Login', onClick: () => navigate('/brand/login'), icon: Mail },
  ];

  return (
    <>
      <nav 
        className={`${isHomePage ? 'fixed' : 'sticky'} top-0 left-0 right-0 z-50 transition-all duration-300`}
        style={{
          opacity: isHomePage ? scrollProgress : 1,
          transform: isHomePage ? `translateY(${scrollProgress < 0.1 ? '-100%' : '0'})` : 'none',
          pointerEvents: isHomePage && scrollProgress < 0.1 ? 'none' : 'auto',
          background: theme === 'dark'
            ? 'linear-gradient(135deg, rgba(15,15,30,0.95) 0%, rgba(25,25,45,0.9) 100%)'
            : 'linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(248,251,255,0.95) 100%)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderBottom: theme === 'dark' 
            ? '1px solid rgba(255,255,255,0.1)' 
            : '1px solid rgba(0,0,0,0.08)',
          boxShadow: theme === 'dark'
            ? '0 8px 32px rgba(0,0,0,0.2), 0 2px 8px rgba(0,0,0,0.1)'
            : '0 8px 32px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.03)',
        }}
      >
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between py-3 min-h-[60px]">
            {/* Logo Section */}
            <Link
              to="/"
              className="flex items-center flex-shrink-0 mr-auto md:mr-8 no-underline transition-all duration-300 hover:-translate-y-0.5"
            >
              <img
                src="/images/influesco-logo.png"
                alt="InfluesCO"
                className="h-8 object-contain"
                style={{
                  filter: theme === 'dark' 
                    ? 'drop-shadow(0 0 16px rgba(91, 141, 239, 0.5))' 
                    : 'drop-shadow(0 0 12px rgba(0, 98, 255, 0.2))'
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
            </Link>

            {/* Desktop Navigation */}
            {!isMobile && (
              <>
                {/* Navigation Links for Brand */}
                {user?.role === 'brand' ? (
                  <div className="flex-1 flex justify-center items-center gap-0">
                    {[
                      { text: 'Dashboard', icon: Home, path: '/brand/dashboard' },
                      { text: 'Search', icon: Search, path: '/brand/search-influencer' },
                      { text: 'Analytics', icon: BarChart3, path: '/brand/analyze-channel' },
                      { text: 'Billing', icon: CreditCard, path: '/brand/my-plan' },
                    ].map((item, index) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={index}
                          to={item.path}
                          className="relative px-4 py-3 mx-1 font-semibold text-sm transition-all duration-300 hover:-translate-y-0.5 flex items-center gap-2 group"
                          style={{
                            color: theme === 'dark' ? '#FFFFFF' : '#15173F',
                          }}
                        >
                          <Icon className="w-4 h-4 transition-transform duration-300 group-hover:scale-110" />
                          {item.text}
                          <span 
                            className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-0 rounded-sm transition-all duration-300 group-hover:w-3/5"
                            style={{
                              background: theme === 'dark' 
                                ? 'linear-gradient(90deg, rgba(139,181,255,0.8) 0%, #5B8DEF 50%, rgba(139,181,255,0.8) 100%)'
                                : 'linear-gradient(90deg, rgba(0,98,255,0.6) 0%, #0062FF 50%, rgba(0,98,255,0.6) 100%)',
                            }}
                          />
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex-1" />
                )}
                
                {/* User Actions */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  {user ? (
                    <>
                      {/* Welcome Text */}
                      <div
                        className="hidden lg:flex items-center mr-2 font-bold text-sm"
                        style={{
                          background: theme === 'dark'
                            ? 'linear-gradient(135deg, #A9B5E0 0%, #FFFFFF 100%)'
                            : 'linear-gradient(135deg, #5D6785 0%, #15173F 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                        }}
                      >
                        Welcome, {user.full_name}
                      </div>

                      {/* Theme Toggle */}
                      <button
                        onClick={toggleTheme}
                        className="p-3 rounded-2xl border-2 transition-all duration-400 hover:-translate-y-0.5"
                        style={{
                          background: theme === 'dark'
                            ? 'linear-gradient(135deg, rgba(139,181,255,0.1) 0%, rgba(91,141,239,0.15) 100%)'
                            : 'linear-gradient(135deg, rgba(0,98,255,0.06) 0%, rgba(91,141,239,0.1) 100%)',
                          backdropFilter: 'blur(10px)',
                          borderColor: theme === 'dark' 
                            ? 'rgba(139,181,255,0.25)' 
                            : 'rgba(0,98,255,0.2)',
                          color: theme === 'dark' ? '#A9B5E0' : '#5D6785',
                        }}
                      >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                      </button>

                      {/* Profile Dropdown */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="transition-all duration-400 hover:-translate-y-0.5 focus:outline-none">
                            <Avatar 
                              className="w-12 h-12 font-extrabold text-lg border-3"
                              style={{
                                background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                                boxShadow: theme === 'dark'
                                  ? '0 12px 35px rgba(91,141,239,0.4)'
                                  : '0 12px 35px rgba(0,98,255,0.3)',
                                borderColor: theme === 'dark' 
                                  ? 'rgba(255,255,255,0.15)' 
                                  : 'rgba(255,255,255,0.9)',
                              }}
                            >
                              <AvatarFallback className="font-extrabold text-white">
                                {user.full_name.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent 
                          className="w-72 mt-2 rounded-2xl overflow-hidden"
                          style={{
                            background: theme === 'dark'
                              ? 'linear-gradient(145deg, rgba(15,15,30,0.95) 0%, rgba(25,25,45,0.9) 100%)'
                              : 'linear-gradient(145deg, rgba(255,255,255,0.98) 0%, rgba(248,251,255,0.95) 100%)',
                            backdropFilter: 'blur(20px)',
                            boxShadow: theme === 'dark'
                              ? '0 25px 80px rgba(0,0,0,0.4), 0 10px 30px rgba(0,0,0,0.3)'
                              : '0 25px 80px rgba(0,0,0,0.1), 0 10px 30px rgba(0,0,0,0.06)',
                            border: '2px solid',
                            borderColor: theme === 'dark' 
                              ? 'rgba(255,255,255,0.1)' 
                              : 'rgba(0,0,0,0.08)',
                          }}
                        >
                          {/* Profile Header */}
                          <div className="p-6 pb-4 border-b-2" style={{ borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }}>
                            <div className="flex items-center gap-4 mb-4">
                              <Avatar 
                                className="w-14 h-14 font-extrabold text-xl"
                                style={{
                                  background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                                }}
                              >
                                <AvatarFallback className="font-extrabold text-white">
                                  {user.full_name.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h6 className="font-extrabold text-base">{user.full_name}</h6>
                                <p className="text-xs text-muted-foreground mt-1">{user.email}</p>
                              </div>
                            </div>
                            <Badge 
                              className="font-extrabold rounded-xl px-3 py-1 border-2"
                              style={{
                                background: theme === 'dark'
                                  ? 'linear-gradient(135deg, rgba(139,181,255,0.2) 0%, rgba(91,141,239,0.25) 100%)'
                                  : 'linear-gradient(135deg, rgba(0,98,255,0.1) 0%, rgba(91,141,239,0.15) 100%)',
                                color: theme === 'dark' ? '#8BB5FF' : '#0062FF',
                                borderColor: theme === 'dark' ? '#5B8DEF' : '#0062FF',
                              }}
                            >
                              {user.role.toUpperCase()}
                            </Badge>
                          </div>

                          {/* Menu Items */}
                          <DropdownMenuItem 
                            onClick={() => navigate('/profile')}
                            className="mx-4 my-2 py-3 rounded-2xl font-bold cursor-pointer transition-all duration-400"
                          >
                            <User className="mr-3 w-5 h-5" style={{ color: theme === 'dark' ? '#8BB5FF' : '#0062FF' }} />
                            Profile
                          </DropdownMenuItem>

                          {user.role === 'brand' && (
                            <DropdownMenuItem 
                              onClick={() => navigate('/brand/dashboard')}
                              className="mx-4 my-2 py-3 rounded-2xl font-bold cursor-pointer transition-all duration-400"
                            >
                              <LayoutDashboard className="mr-3 w-5 h-5" style={{ color: theme === 'dark' ? '#8BB5FF' : '#0062FF' }} />
                              Dashboard
                            </DropdownMenuItem>
                          )}

                          {user.role === 'admin' && (
                            <DropdownMenuItem 
                              onClick={() => navigate('/admin/dashboard')}
                              className="mx-4 my-2 py-3 rounded-2xl font-bold cursor-pointer transition-all duration-400"
                            >
                              <ShieldCheck className="mr-3 w-5 h-5" style={{ color: theme === 'dark' ? '#8BB5FF' : '#0062FF' }} />
                              Admin Panel
                            </DropdownMenuItem>
                          )}

                          <DropdownMenuSeparator className="my-2 mx-4" />

                          <DropdownMenuItem 
                            onClick={handleLogout}
                            className="mx-4 my-2 mb-3 py-3 rounded-2xl font-bold cursor-pointer transition-all duration-400"
                          >
                            <LogOut className="mr-3 w-5 h-5" style={{ color: theme === 'dark' ? '#8BB5FF' : '#0062FF' }} />
                            Logout
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </>
                  ) : (
                    <>
                      {/* Theme Toggle for Guests */}
                      <button
                        onClick={toggleTheme}
                        className="p-3 rounded-2xl border-2 transition-all duration-400 hover:-translate-y-0.5"
                        style={{
                          background: theme === 'dark'
                            ? 'linear-gradient(135deg, rgba(139,181,255,0.1) 0%, rgba(91,141,239,0.15) 100%)'
                            : 'linear-gradient(135deg, rgba(0,98,255,0.06) 0%, rgba(91,141,239,0.1) 100%)',
                          backdropFilter: 'blur(10px)',
                          borderColor: theme === 'dark' 
                            ? 'rgba(139,181,255,0.25)' 
                            : 'rgba(0,98,255,0.2)',
                          color: theme === 'dark' ? '#A9B5E0' : '#5D6785',
                        }}
                      >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                      </button>

                      {/* Login Button */}
                      <Button
                        asChild
                        variant="outline"
                        className="px-6 py-3 rounded-2xl font-semibold text-sm border-2 transition-all duration-300 hover:-translate-y-0.5"
                        style={{
                          borderColor: theme === 'dark' 
                            ? 'rgba(139,181,255,0.4)' 
                            : 'rgba(0,98,255,0.3)',
                          color: theme === 'dark' ? '#8BB5FF' : '#0062FF',
                          background: 'transparent',
                        }}
                      >
                        <Link to="/brand/login">Sign In</Link>
                      </Button>

                      {/* Get Started Button */}
                      <Button
                        asChild
                        className="px-6 py-4 rounded-2xl font-extrabold text-sm transition-all duration-400 hover:-translate-y-1 border-2 border-transparent"
                        style={{
                          background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                          boxShadow: '0 12px 35px rgba(0, 98, 255, 0.3)',
                        }}
                      >
                        <Link to="/brand/register">Get Started</Link>
                      </Button>
                    </>
                  )}
                </div>
              </>
            )}

            {/* Mobile Menu Button */}
            {isMobile && (
              <button
                onClick={handleDrawerToggle}
                className="p-3 rounded-2xl border-2 transition-all duration-400 hover:scale-105"
                style={{
                  background: theme === 'dark'
                    ? 'linear-gradient(135deg, rgba(139,181,255,0.1) 0%, rgba(91,141,239,0.15) 100%)'
                    : 'linear-gradient(135deg, rgba(0,98,255,0.06) 0%, rgba(91,141,239,0.1) 100%)',
                  backdropFilter: 'blur(10px)',
                  borderColor: theme === 'dark' 
                    ? 'rgba(139,181,255,0.25)' 
                    : 'rgba(0,98,255,0.2)',
                  color: theme === 'dark' ? '#FFFFFF' : '#15173F',
                }}
              >
                <MenuIcon className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent 
          side="left" 
          className="w-80 p-0 overflow-y-auto"
          style={{
            background: theme === 'dark'
              ? 'linear-gradient(145deg, rgba(15,15,30,0.95) 0%, rgba(25,25,45,0.9) 100%)'
              : 'linear-gradient(145deg, rgba(255,255,255,0.98) 0%, rgba(248,251,255,0.95) 100%)',
            backdropFilter: 'blur(20px)',
            borderRight: '2px solid',
            borderColor: theme === 'dark' 
              ? 'rgba(255,255,255,0.1)' 
              : 'rgba(0,0,0,0.08)',
          }}
        >
          <div className="text-center p-6">
            {/* Mobile Logo */}
            <div className="mt-4 mb-8 flex items-center justify-center">
              <img
                src="/images/influesco-logo.png"
                alt="InfluesCO"
                className="h-9 mr-4 object-contain"
                style={{
                  filter: theme === 'dark' 
                    ? 'drop-shadow(0 0 12px rgba(91, 141, 239, 0.6))' 
                    : 'drop-shadow(0 0 8px rgba(0, 98, 255, 0.3))'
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
                className="text-2xl font-extrabold hidden"
                style={{
                  background: theme === 'dark'
                    ? 'linear-gradient(135deg, #8BB5FF 0%, #5B8DEF 100%)'
                    : 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                InfluesCO
              </span>
            </div>

            {/* Theme Toggle */}
            <div className="px-4 mb-6">
              <Button
                onClick={toggleTheme}
                variant="outline"
                className="w-full py-6 rounded-2xl font-extrabold text-base border-2 transition-all duration-400"
                style={{
                  borderColor: theme === 'dark' ? '#5B8DEF' : '#0062FF',
                  color: theme === 'dark' ? '#5B8DEF' : '#0062FF',
                  background: theme === 'dark'
                    ? 'linear-gradient(135deg, rgba(139,181,255,0.1) 0%, rgba(91,141,239,0.15) 100%)'
                    : 'linear-gradient(135deg, rgba(0,98,255,0.06) 0%, rgba(91,141,239,0.1) 100%)',
                }}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="mr-3 w-5 h-5" />
                    Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="mr-3 w-5 h-5" />
                    Dark Mode
                  </>
                )}
              </Button>
            </div>

            <Separator className="mb-4" />

            {/* Menu Items */}
            <div className="px-4">
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={index}
                    onClick={() => {
                      item.onClick();
                      handleDrawerToggle();
                    }}
                    className="w-full flex items-center py-4 px-4 mb-3 rounded-2xl font-extrabold text-base transition-all duration-400 hover:translate-x-3 cursor-pointer"
                    style={{
                      color: theme === 'dark' ? '#FFFFFF' : '#15173F',
                      backgroundColor: 'transparent',
                      border: 'none',
                      textAlign: 'left',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = theme === 'dark' 
                        ? 'rgba(139,181,255,0.15)' 
                        : 'rgba(0,98,255,0.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    {Icon && (
                      <Icon 
                        className="w-6 h-6 mr-4" 
                        style={{ color: theme === 'dark' ? '#8BB5FF' : '#0062FF' }} 
                      />
                    )}
                    <span>{item.text}</span>
                  </button>
                );
              })}
              
              {!user && (
                <div className="px-2 mt-6">
                  <Button
                    onClick={() => {
                      navigate('/brand/register');
                      handleDrawerToggle();
                    }}
                    className="w-full py-7 rounded-2xl font-extrabold text-lg tracking-wide border-2 border-transparent transition-all duration-400"
                    style={{
                      background: 'linear-gradient(135deg, #0062FF 0%, #5B8DEF 100%)',
                      boxShadow: '0 12px 35px rgba(0, 98, 255, 0.3)',
                    }}
                  >
                    Get Started
                  </Button>
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};