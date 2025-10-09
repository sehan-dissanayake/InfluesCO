import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import { useThemeContext } from '../contexts/ThemeContext';
import { Separator } from '@/components/ui/separator';

export const Footer: React.FC = () => {
  const { theme } = useThemeContext();
  
  return (
    <footer
      className="relative overflow-hidden py-16 mt-auto"
      style={{
        background: theme === 'dark'
          ? 'linear-gradient(180deg, #121432 0%, #0A0C1B 100%)'
          : 'linear-gradient(180deg, #F0F4FF 0%, #E6EEFF 100%)',
        color: theme === 'dark' ? '#FFFFFF' : '#15173F',
      }}
    >
      {/* Top gradient line */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: theme === 'dark'
            ? 'linear-gradient(90deg, rgba(91, 141, 239, 0), rgba(91, 141, 239, 0.5), rgba(91, 141, 239, 0))'
            : 'linear-gradient(90deg, rgba(0, 98, 255, 0), rgba(0, 98, 255, 0.3), rgba(0, 98, 255, 0))',
        }}
      />

      {/* Background glow effect */}
      <div
        className="absolute top-1/2 left-0 w-4/5 h-96 pointer-events-none -translate-x-1/3 -translate-y-1/2"
        style={{
          background: theme === 'dark'
            ? 'radial-gradient(circle, rgba(91, 141, 239, 0.05) 0%, rgba(91, 141, 239, 0) 70%)'
            : 'radial-gradient(circle, rgba(0, 98, 255, 0.03) 0%, rgba(0, 98, 255, 0) 70%)',
          zIndex: 0,
        }}
      />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Main footer content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 mb-12">
          {/* Company Info */}
          <div>
            <div className="flex items-center mb-4">
              <img
                src="/images/influesco-logo.png"
                alt="InfluesCO"
                className="h-10 mr-3 object-contain"
                style={{
                  filter: theme === 'dark'
                    ? 'brightness(0) invert(1) drop-shadow(0 0 8px rgba(91, 141, 239, 0.6))'
                    : 'drop-shadow(0 0 8px rgba(0, 98, 255, 0.2))',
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
                className="text-2xl font-bold hidden fallback-text"
                style={{
                  background: theme === 'dark'
                    ? 'linear-gradient(90deg, #5B8DEF 0%, #8DB5FF 100%)'
                    : 'linear-gradient(90deg, #0062FF 0%, #5B8DEF 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                InfluesCO
              </span>
            </div>
            <p
              className="text-sm mb-6 max-w-xs leading-relaxed"
              style={{
                color: theme === 'dark' ? '#D1D5DB' : '#6B7280',
              }}
            >
              Sri Lanka's premier platform for connecting brands with the perfect YouTube influencers.
              Data-driven insights for successful marketing campaigns.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Facebook, href: '#' },
                { icon: Twitter, href: '#' },
                { icon: Linkedin, href: '#' },
                { icon: Instagram, href: '#' },
              ].map((social, index) => {
                const Icon = social.icon;
                return (
                  <a
                    key={index}
                    href={social.href}
                    className="p-2 rounded-lg transition-all duration-300 hover:-translate-y-1"
                    style={{
                      background: theme === 'dark' 
                        ? 'rgba(255, 255, 255, 0.1)' 
                        : 'rgba(0, 98, 255, 0.05)',
                      color: theme === 'dark' ? '#FFFFFF' : '#0062FF',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = theme === 'dark' 
                        ? 'rgba(255, 255, 255, 0.15)' 
                        : 'rgba(0, 98, 255, 0.1)';
                      e.currentTarget.style.boxShadow = theme === 'dark'
                        ? '0 4px 12px rgba(255, 255, 255, 0.2)'
                        : '0 4px 12px rgba(0, 98, 255, 0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = theme === 'dark' 
                        ? 'rgba(255, 255, 255, 0.1)' 
                        : 'rgba(0, 98, 255, 0.05)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3
              className="text-lg font-semibold mb-6 relative inline-block"
              style={{
                color: theme === 'dark' ? '#FFFFFF' : '#15173F',
              }}
            >
              Quick Links
              <span
                className="absolute bottom-[-8px] left-0 w-10 h-[3px] rounded-sm"
                style={{
                  background: theme === 'dark'
                    ? 'linear-gradient(90deg, #5B8DEF, rgba(91, 141, 239, 0.3))'
                    : 'linear-gradient(90deg, #0062FF, rgba(0, 98, 255, 0.3))',
                }}
              />
            </h3>
            <div className="flex flex-col gap-3">
              {[
                { text: 'Home', href: '/' },
                { text: 'Get Started', href: '/brand/register' },
                { text: 'Brand Login', href: '/brand/login' },
                { text: 'Admin', href: '/admin/login' },
              ].map((link, index) => (
                <Link
                  key={index}
                  to={link.href}
                  className="text-sm transition-all duration-200 hover:translate-x-1 inline-block"
                  style={{
                    color: theme === 'dark' ? '#D1D5DB' : '#6B7280',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = theme === 'dark' ? '#8BB5FF' : '#0062FF';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = theme === 'dark' ? '#D1D5DB' : '#6B7280';
                  }}
                >
                  {link.text}
                </Link>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h3
              className="text-lg font-semibold mb-6 relative inline-block"
              style={{
                color: theme === 'dark' ? '#FFFFFF' : '#15173F',
              }}
            >
              Services
              <span
                className="absolute bottom-[-8px] left-0 w-10 h-[3px] rounded-sm"
                style={{
                  background: theme === 'dark'
                    ? 'linear-gradient(90deg, #5B8DEF, rgba(91, 141, 239, 0.3))'
                    : 'linear-gradient(90deg, #0062FF, rgba(0, 98, 255, 0.3))',
                }}
              />
            </h3>
            <div className="flex flex-col gap-3">
              {[
                'Influencer Discovery',
                'Campaign Management',
                'Analytics & Insights',
                'Performance Tracking',
              ].map((service, index) => (
                <div
                  key={index}
                  className="text-sm transition-all duration-200 hover:translate-x-1 cursor-pointer"
                  style={{
                    color: theme === 'dark' ? '#D1D5DB' : '#6B7280',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = theme === 'dark' ? '#8BB5FF' : '#0062FF';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = theme === 'dark' ? '#D1D5DB' : '#6B7280';
                  }}
                >
                  {service}
                </div>
              ))}
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <h3
              className="text-lg font-semibold mb-6 relative inline-block"
              style={{
                color: theme === 'dark' ? '#FFFFFF' : '#15173F',
              }}
            >
              Contact Us
              <span
                className="absolute bottom-[-8px] left-0 w-10 h-[3px] rounded-sm"
                style={{
                  background: theme === 'dark'
                    ? 'linear-gradient(90deg, #5B8DEF, rgba(91, 141, 239, 0.3))'
                    : 'linear-gradient(90deg, #0062FF, rgba(0, 98, 255, 0.3))',
                }}
              />
            </h3>
            <div className="flex flex-col gap-3">
              {[
                { icon: Mail, text: 'hello@influesco.lk' },
                { icon: Phone, text: '+94 11 234 5678' },
                { icon: MapPin, text: 'Colombo, Sri Lanka' },
              ].map((contact, index) => {
                const Icon = contact.icon;
                return (
                  <div
                    key={index}
                    className="flex items-center gap-3 transition-all duration-200 hover:translate-x-1 group"
                  >
                    <Icon
                      className="w-4 h-4 transition-colors duration-200"
                      style={{
                        color: theme === 'dark' ? '#D1D5DB' : '#0062FF',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = theme === 'dark' ? '#8BB5FF' : '#0062FF';
                      }}
                    />
                    <span
                      className="text-sm transition-colors duration-200"
                      style={{
                        color: theme === 'dark' ? '#D1D5DB' : '#6B7280',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = theme === 'dark' ? '#8BB5FF' : '#0062FF';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = theme === 'dark' ? '#D1D5DB' : '#6B7280';
                      }}
                    >
                      {contact.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Divider with glow */}
        <div className="relative my-8">
          <Separator 
            className="w-full"
            style={{
              backgroundColor: theme === 'dark' 
                ? 'rgba(255, 255, 255, 0.1)' 
                : 'rgba(21, 23, 63, 0.1)',
            }}
          />
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-px"
            style={{
              background: theme === 'dark'
                ? 'linear-gradient(90deg, rgba(91, 141, 239, 0), rgba(91, 141, 239, 0.8), rgba(91, 141, 239, 0))'
                : 'linear-gradient(90deg, rgba(0, 98, 255, 0), rgba(0, 98, 255, 0.5), rgba(0, 98, 255, 0))',
            }}
          />
        </div>

        {/* Bottom section */}
        <div className="flex flex-wrap justify-between items-center gap-6 animate-fadeIn">
          <p
            className="text-sm font-medium"
            style={{
              color: theme === 'dark' ? '#9CA3AF' : '#6B7280',
            }}
          >
            © 2025{' '}
            <span
              style={{
                color: theme === 'dark' ? '#8BB5FF' : '#0062FF',
              }}
            >
              InfluesCO
            </span>
            . All rights reserved.
          </p>
          <div className="flex gap-8">
            {[
              { text: 'Privacy Policy', href: '/privacy' },
              { text: 'Terms of Service', href: '/terms' },
              { text: 'Cookie Policy', href: '/cookies' },
            ].map((link, index) => (
              <Link
                key={index}
                to={link.href}
                className="text-sm transition-colors duration-200"
                style={{
                  color: theme === 'dark' ? '#9CA3AF' : '#6B7280',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = theme === 'dark' ? '#8BB5FF' : '#0062FF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = theme === 'dark' ? '#9CA3AF' : '#6B7280';
                }}
              >
                {link.text}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
