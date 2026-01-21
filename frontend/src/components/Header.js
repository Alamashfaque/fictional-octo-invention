import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';
import { Menu, X, Globe } from 'lucide-react';

const Header = () => {
  const { t } = useTranslation();
  const { language, toggleLanguage } = useLanguage();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/competitions', label: t('nav.competitions') },
    { to: '/news', label: t('nav.news') },
    { to: '/faq', label: t('nav.faq') },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md dark:bg-[#121212]/80 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2 rtl:space-x-reverse">
            <div className="w-10 h-10 bg-qatar-maroon rounded-md flex items-center justify-center text-white font-bold">
              GY
            </div>
            <span className={`text-lg font-bold ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
              {language === 'ar' ? 'جائزة الشباب الخليجي' : 'Gulf Youth Award'}
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-6 rtl:space-x-reverse">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-gray-700 hover:text-qatar-maroon transition-colors dark:text-gray-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLanguage}
              data-testid="language-toggle-btn"
              className="rounded-full"
            >
              <Globe className="h-5 w-5" />
            </Button>

            {user ? (
              <div className="hidden md:flex items-center space-x-3 rtl:space-x-reverse">
                <Link to="/dashboard">
                  <Button variant="ghost" data-testid="dashboard-btn">
                    {t('nav.dashboard')}
                  </Button>
                </Link>
                <Button
                  onClick={logout}
                  variant="outline"
                  data-testid="logout-btn"
                  className="border-qatar-maroon text-qatar-maroon hover:bg-qatar-maroon hover:text-white"
                >
                  {t('nav.logout')}
                </Button>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-3 rtl:space-x-reverse">
                <Link to="/login">
                  <Button variant="ghost" data-testid="login-btn">{t('nav.login')}</Button>
                </Link>
                <Link to="/register">
                  <Button
                    data-testid="register-btn"
                    className="bg-qatar-maroon text-white hover:bg-qatar-maroon-dark shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    {t('nav.register')}
                  </Button>
                </Link>
              </div>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2" data-testid="mobile-menu">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block py-2 text-gray-700 hover:text-qatar-maroon dark:text-gray-200"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">
                    {t('nav.dashboard')}
                  </Button>
                </Link>
                <Button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  variant="outline"
                  className="w-full"
                >
                  {t('nav.logout')}
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">
                    {t('nav.login')}
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full bg-qatar-maroon text-white hover:bg-qatar-maroon-dark">
                    {t('nav.register')}
                  </Button>
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;