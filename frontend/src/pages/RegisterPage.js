import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Checkbox } from '../components/ui/checkbox';
import { toast } from 'sonner';

const RegisterPage = () => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    date_of_birth: '',
    gender: '',
    id_number: '',
    country: '',
    nationality: '',
    phone: '',
    terms_accepted: false
  });
  const [loading, setLoading] = useState(false);

  const countries = ['Bahrain', 'Kuwait', 'Oman', 'Qatar', 'Saudi Arabia', 'UAE'];
  const countriesAr = ['البحرين', 'الكويت', 'عمان', 'قطر', 'السعودية', 'الإمارات'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.terms_accepted) {
      toast.error(language === 'ar' ? 'يجب الموافقة على الشروط والأحكام' : 'You must accept the terms and conditions');
      return;
    }
    setLoading(true);
    try {
      await register(formData);
      toast.success(t('common.success'));
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.detail || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-qatar-maroon/5 via-transparent to-neural-purple/5">
      <div className="max-w-2xl mx-auto">
        <Card className="p-8 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md shadow-xl" data-testid="register-card">
          <div className="text-center mb-8">
            <h2 className={`text-3xl font-bold ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
              {t('auth.register')}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {language === 'ar'
                ? 'أنشئ حساباً جديداً'
                : 'Create a new account'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6" data-testid="register-form">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="full_name">{t('auth.full_name')}</Label>
                <Input
                  id="full_name"
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  required
                  data-testid="fullname-input"
                  className="mt-1 bg-transparent border-gray-300 focus:border-qatar-maroon"
                />
              </div>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="password">{t('auth.password')}</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  data-testid="password-input"
                  minLength={8}
                  className="mt-1 bg-transparent border-gray-300 focus:border-qatar-maroon"
                />
              </div>
              <div>
                <Label htmlFor="phone">
                  {language === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  data-testid="phone-input"
                  className="mt-1 bg-transparent border-gray-300 focus:border-qatar-maroon"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="date_of_birth">
                  {language === 'ar' ? 'تاريخ الميلاد' : 'Date of Birth'}
                </Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                  required
                  data-testid="dob-input"
                  className="mt-1 bg-transparent border-gray-300 focus:border-qatar-maroon"
                />
              </div>
              <div>
                <Label htmlFor="gender">{language === 'ar' ? 'الجنس' : 'Gender'}</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) => setFormData({ ...formData, gender: value })}
                >
                  <SelectTrigger data-testid="gender-select" className="mt-1 bg-transparent border-gray-300">
                    <SelectValue placeholder={language === 'ar' ? 'اختر' : 'Select'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">{language === 'ar' ? 'ذكر' : 'Male'}</SelectItem>
                    <SelectItem value="female">{language === 'ar' ? 'أنثى' : 'Female'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="id_number">
                  {language === 'ar' ? 'رقم الهوية' : 'ID Number'}
                </Label>
                <Input
                  id="id_number"
                  type="text"
                  value={formData.id_number}
                  onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
                  required
                  data-testid="id-input"
                  className="mt-1 bg-transparent border-gray-300 focus:border-qatar-maroon"
                />
              </div>
              <div>
                <Label htmlFor="country">{language === 'ar' ? 'الدولة' : 'Country'}</Label>
                <Select
                  value={formData.country}
                  onValueChange={(value) => setFormData({ ...formData, country: value })}
                >
                  <SelectTrigger data-testid="country-select" className="mt-1 bg-transparent border-gray-300">
                    <SelectValue placeholder={language === 'ar' ? 'اختر' : 'Select'} />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country, index) => (
                      <SelectItem key={country} value={country}>
                        {language === 'ar' ? countriesAr[index] : country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="nationality">{language === 'ar' ? 'الجنسية' : 'Nationality'}</Label>
              <Select
                value={formData.nationality}
                onValueChange={(value) => setFormData({ ...formData, nationality: value })}
              >
                <SelectTrigger data-testid="nationality-select" className="mt-1 bg-transparent border-gray-300">
                  <SelectValue placeholder={language === 'ar' ? 'اختر' : 'Select'} />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country, index) => (
                    <SelectItem key={country} value={country}>
                      {language === 'ar' ? countriesAr[index] : country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <Checkbox
                id="terms"
                checked={formData.terms_accepted}
                onCheckedChange={(checked) => setFormData({ ...formData, terms_accepted: checked })}
                data-testid="terms-checkbox"
              />
              <Label htmlFor="terms" className="text-sm cursor-pointer">
                {language === 'ar'
                  ? 'أوافق على الشروط والأحكام'
                  : 'I accept the terms and conditions'}
              </Label>
            </div>

            <Button
              type="submit"
              disabled={loading}
              data-testid="register-submit-btn"
              className="w-full bg-qatar-maroon hover:bg-qatar-maroon-dark text-white shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {loading ? t('common.loading') : t('auth.register')}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              {language === 'ar' ? 'لديك حساب بالفعل؟' : 'Already have an account?'}{' '}
              <Link to="/login" className="text-qatar-maroon hover:underline font-semibold">
                {t('auth.login')}
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;