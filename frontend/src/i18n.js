import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  ar: {
    translation: {
      'nav.home': 'الرئيسية',
      'nav.about': 'عن الجائزة',
      'nav.competitions': 'المسابقات',
      'nav.news': 'الأخبار',
      'nav.faq': 'الأسئلة الشائعة',
      'nav.contact': 'اتصل بنا',
      'nav.login': 'تسجيل الدخول',
      'nav.register': 'التسجيل',
      'nav.dashboard': 'لوحة التحكم',
      'nav.logout': 'تسجيل الخروج',
      'hero.title': 'جائزة الشباب الخليجي',
      'hero.subtitle': 'تحدي البيانات',
      'hero.description': 'مبادرة إقليمية لتمكين شباب دول مجلس التعاون الخليجي في مجالات تحليل البيانات والإحصاء والذكاء الاصطناعي',
      'hero.cta': 'سجل الآن',
      'hero.learn_more': 'اعرف المزيد',
      'footer.ministry': 'وزارة الرياضة والشباب - دولة قطر',
      'footer.rights': 'جميع الحقوق محفوظة',
      'auth.email': 'البريد الإلكتروني',
      'auth.password': 'كلمة المرور',
      'auth.full_name': 'الاسم الكامل',
      'auth.login': 'تسجيل الدخول',
      'auth.register': 'إنشاء حساب',
      'auth.verify_2fa': 'التحقق',
      'auth.2fa_code': 'رمز التحقق',
      'auth.2fa_sent': 'تم إرسال رمز التحقق إلى بريدك الإلكتروني',
      'dashboard.welcome': 'مرحباً',
      'dashboard.my_submissions': 'طلباتي',
      'dashboard.new_submission': 'طلب جديد',
      'dashboard.notifications': 'الإشعارات',
      'dashboard.profile': 'الملف الشخصي',
      'submission.title': 'عنوان المشروع',
      'submission.description': 'وصف الفكرة',
      'submission.objectives': 'الأهداف',
      'submission.tools': 'الأدوات والتقنيات',
      'submission.beneficiaries': 'المستفيدون',
      'submission.submit': 'تقديم',
      'submission.save_draft': 'حفظ كمسودة',
      'common.loading': 'جاري التحميل...',
      'common.error': 'حدث خطأ',
      'common.success': 'تمت العملية بنجاح',
      'common.close': 'إغلاق',
      'common.save': 'حفظ',
      'common.cancel': 'إلغاء',
      'common.edit': 'تعديل',
      'common.delete': 'حذف'
    }
  },
  en: {
    translation: {
      'nav.home': 'Home',
      'nav.about': 'About',
      'nav.competitions': 'Competitions',
      'nav.news': 'News',
      'nav.faq': 'FAQ',
      'nav.contact': 'Contact',
      'nav.login': 'Login',
      'nav.register': 'Register',
      'nav.dashboard': 'Dashboard',
      'nav.logout': 'Logout',
      'hero.title': 'Gulf Youth Challenge',
      'hero.subtitle': 'Data Challenge',
      'hero.description': 'A regional initiative to empower GCC youth in data analysis, statistics, and artificial intelligence',
      'hero.cta': 'Register Now',
      'hero.learn_more': 'Learn More',
      'footer.ministry': 'Ministry of Sports and Youth - State of Qatar',
      'footer.rights': 'All Rights Reserved',
      'auth.email': 'Email',
      'auth.password': 'Password',
      'auth.full_name': 'Full Name',
      'auth.login': 'Login',
      'auth.register': 'Register',
      'auth.verify_2fa': 'Verify',
      'auth.2fa_code': 'Verification Code',
      'auth.2fa_sent': 'Verification code sent to your email',
      'dashboard.welcome': 'Welcome',
      'dashboard.my_submissions': 'My Submissions',
      'dashboard.new_submission': 'New Submission',
      'dashboard.notifications': 'Notifications',
      'dashboard.profile': 'Profile',
      'submission.title': 'Project Title',
      'submission.description': 'Project Description',
      'submission.objectives': 'Objectives',
      'submission.tools': 'Tools and Technologies',
      'submission.beneficiaries': 'Target Beneficiaries',
      'submission.submit': 'Submit',
      'submission.save_draft': 'Save as Draft',
      'common.loading': 'Loading...',
      'common.error': 'An error occurred',
      'common.success': 'Success',
      'common.close': 'Close',
      'common.save': 'Save',
      'common.cancel': 'Cancel',
      'common.edit': 'Edit',
      'common.delete': 'Delete'
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'ar',
    fallbackLng: 'ar',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;