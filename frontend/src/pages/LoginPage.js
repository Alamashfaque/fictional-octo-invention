import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { toast } from 'sonner';

const LoginPage = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { login, verify2FA } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('login');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    code: ''
  });
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await login(formData.email, formData.password);
      if (response.requires_2fa) {
        setStep('2fa');
        toast.success(t('auth.2fa_sent'));
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verify2FA(formData.email, formData.code);
      toast.success(t('common.success'));
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-qatar-maroon/5 via-transparent to-neural-purple/5">
      <Card className="w-full max-w-md p-8 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md shadow-xl" data-testid="login-card">
        <div className="text-center mb-8">
          <h2 className={`text-3xl font-bold ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
            {t('auth.login')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {step === 'login'
              ? language === 'ar'
                ? 'قم بتسجيل الدخول إلى حسابك'
                : 'Sign in to your account'
              : language === 'ar'
              ? 'أدخل رمز التحقق'
              : 'Enter verification code'}
          </p>
        </div>

        {step === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-6" data-testid="login-form">
            <div>
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                data-testid="email-input"
                className="mt-1 bg-transparent border-gray-300 focus:border-qatar-maroon"
              />
            </div>
            <div>
              <Label htmlFor="password">{t('auth.password')}</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                data-testid="password-input"
                className="mt-1 bg-transparent border-gray-300 focus:border-qatar-maroon"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              data-testid="login-submit-btn"
              className="w-full bg-qatar-maroon hover:bg-qatar-maroon-dark text-white shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {loading ? t('common.loading') : t('auth.login')}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerify2FA} className="space-y-6" data-testid="2fa-form">
            <div>
              <Label htmlFor="code">{t('auth.2fa_code')}</Label>
              <Input
                id="code"
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                required
                data-testid="2fa-code-input"
                placeholder="000000"
                maxLength={6}
                className="mt-1 bg-transparent border-gray-300 focus:border-qatar-maroon text-center text-2xl tracking-widest"
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              data-testid="2fa-submit-btn"
              className="w-full bg-qatar-maroon hover:bg-qatar-maroon-dark text-white shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {loading ? t('common.loading') : t('auth.verify_2fa')}
            </Button>
          </form>
        )}

        <div className="mt-6 text-center">
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar' ? 'ليس لديك حساب؟' : "Don't have an account?"}{' '}
            <Link to="/register" className="text-qatar-maroon hover:underline font-semibold">
              {t('auth.register')}
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;