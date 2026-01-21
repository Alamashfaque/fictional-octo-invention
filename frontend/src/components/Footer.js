import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import { Link } from 'react-router-dom';

const Footer = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-50 dark:bg-[#0A0A0A] border-t border-gray-200 dark:border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className={`text-lg font-bold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
              {language === 'ar' ? 'جائزة الشباب الخليجي' : 'Gulf Youth Challenge'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {language === 'ar'
                ? 'مبادرة إقليمية لتمكين شباب دول مجلس التعاون الخليجي'
                : 'A regional initiative to empower GCC youth'}
            </p>
          </div>

          <div>
            <h4 className={`font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
              {language === 'ar' ? 'روابط سريعة' : 'Quick Links'}
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-gray-600 hover:text-qatar-maroon dark:text-gray-400">
                  {t('nav.about')}
                </Link>
              </li>
              <li>
                <Link to="/competitions" className="text-gray-600 hover:text-qatar-maroon dark:text-gray-400">
                  {t('nav.competitions')}
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-gray-600 hover:text-qatar-maroon dark:text-gray-400">
                  {t('nav.faq')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className={`font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
              {language === 'ar' ? 'اتصل بنا' : 'Contact'}
            </h4>
            <p className="text-gray-600 dark:text-gray-400">
              {t('footer.ministry')}
            </p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-white/10 text-center text-gray-600 dark:text-gray-400">
          <p>
            © {currentYear} {t('footer.ministry')}. {t('footer.rights')}.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;