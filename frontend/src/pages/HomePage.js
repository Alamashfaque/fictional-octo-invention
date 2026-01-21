import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Trophy, Users, TrendingUp, Award } from 'lucide-react';
import { motion } from 'framer-motion';

const HomePage = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();

  const features = [
    {
      icon: <Trophy className="w-8 h-8 text-qatar-maroon" />,
      title: language === 'ar' ? 'مسابقة تحدي البيانات' : 'Data Challenge Competition',
      description: language === 'ar'
        ? 'شارك في تحديات البيانات والذكاء الاصطناعي'
        : 'Participate in data and AI challenges'
    },
    {
      icon: <Users className="w-8 h-8 text-neural-purple" />,
      title: language === 'ar' ? 'شبكة خليجية' : 'GCC Network',
      description: language === 'ar'
        ? 'انضم إلى مجتمع من الشباب الموهوبين'
        : 'Join a community of talented youth'
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-data-cyan" />,
      title: language === 'ar' ? 'تطوير المهارات' : 'Skill Development',
      description: language === 'ar'
        ? 'طور مهاراتك في تحليل البيانات'
        : 'Develop your data analysis skills'
    },
    {
      icon: <Award className="w-8 h-8 text-dune" />,
      title: language === 'ar' ? 'جوائز قيمة' : 'Valuable Prizes',
      description: language === 'ar'
        ? 'اربح جوائز نقدية وعينية'
        : 'Win cash and in-kind prizes'
    }
  ];

  return (
    <div className="min-h-screen">
      <section
        className="relative py-20 md:py-32 bg-gradient-to-br from-qatar-maroon/5 via-neural-purple/5 to-transparent"
        data-testid="hero-section"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1
                className={`text-4xl md:text-6xl font-bold tracking-tight mb-4 ${
                  language === 'ar' ? 'font-cairo' : 'font-space'
                }`}
                data-testid="hero-title"
              >
                <span className="text-qatar-maroon">{t('hero.title')}</span>
                <br />
                <span className="text-neural-purple">{t('hero.subtitle')}</span>
              </h1>
              <p className="text-lg md:text-xl leading-relaxed text-gray-700 dark:text-gray-300 mb-8">
                {t('hero.description')}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/register">
                  <Button
                    size="lg"
                    data-testid="hero-cta-btn"
                    className="bg-qatar-maroon text-white hover:bg-qatar-maroon-dark shadow-lg hover:shadow-xl transition-all duration-300 px-8"
                  >
                    {t('hero.cta')}
                  </Button>
                </Link>
                <Link to="/about">
                  <Button
                    size="lg"
                    variant="outline"
                    data-testid="hero-learn-more-btn"
                    className="border-2 border-qatar-maroon text-qatar-maroon hover:bg-qatar-maroon hover:text-white transition-all duration-300 px-8"
                  >
                    {t('hero.learn_more')}
                  </Button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative"
            >
              <img
                src="https://images.pexels.com/photos/5561913/pexels-photo-5561913.jpeg"
                alt="Youth collaborating"
                className="rounded-lg shadow-2xl w-full h-auto"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-qatar-maroon/20 to-transparent rounded-lg"></div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white dark:bg-[#0A0A0A]" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className={`text-3xl md:text-5xl font-semibold text-center mb-12 ${
              language === 'ar' ? 'font-cairo' : 'font-space'
            }`}
          >
            {language === 'ar' ? 'لماذا تشارك؟' : 'Why Participate?'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="p-6 h-full bg-white/80 dark:bg-[#121212]/80 backdrop-blur-md border border-gray-200 dark:border-white/10 hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className={`text-xl font-semibold mb-2 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="py-20 bg-gradient-to-br from-qatar-maroon/5 via-transparent to-neural-purple/5"
        data-testid="cta-section"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className={`text-3xl md:text-5xl font-bold mb-6 ${
              language === 'ar' ? 'font-cairo' : 'font-space'
            }`}
          >
            {language === 'ar'
              ? 'ابدأ رحلتك اليوم'
              : 'Start Your Journey Today'}
          </h2>
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-8">
            {language === 'ar'
              ? 'سجل الآن وكن جزءًا من جيل البيانات'
              : 'Register now and be part of the data generation'}
          </p>
          <Link to="/register">
            <Button
              size="lg"
              data-testid="cta-register-btn"
              className="bg-qatar-maroon text-white hover:bg-qatar-maroon-dark shadow-lg hover:shadow-xl transition-all duration-300 px-12"
            >
              {t('hero.cta')}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;