import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTranslation } from 'react-i18next';
import { Navigate, Link } from 'react-router-dom';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { FileText, Plus, Bell, User, BarChart3 } from 'lucide-react';
import api from '../utils/api';

const DashboardPage = () => {
  const { user, loading } = useAuth();
  const { language } = useLanguage();
  const { t } = useTranslation();
  const [submissions, setSubmissions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      if (user.role === 'participant') {
        const [submissionsRes, notificationsRes] = await Promise.all([
          api.get('/submissions/my'),
          api.get('/notifications')
        ]);
        setSubmissions(submissionsRes.data);
        setNotifications(notificationsRes.data.slice(0, 5));
      } else if (user.role === 'admin') {
        const statsRes = await api.get('/dashboard/stats');
        setStats(statsRes.data);
      } else {
        const submissionsRes = await api.get('/submissions?status=submitted');
        setSubmissions(submissionsRes.data);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setDataLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  const getStatusBadgeClass = (status) => {
    const baseClass = "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium";
    switch (status) {
      case 'draft':
        return `${baseClass} bg-gray-200 text-gray-800`;
      case 'submitted':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'accepted':
        return `${baseClass} bg-green-100 text-green-800`;
      case 'rejected':
        return `${baseClass} bg-red-100 text-red-800`;
      default:
        return `${baseClass} bg-gray-200 text-gray-800`;
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-qatar-maroon/5 via-transparent to-neural-purple/5">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className={`text-3xl font-bold ${language === 'ar' ? 'font-cairo' : 'font-space'}`} data-testid="dashboard-title">
            {t('dashboard.welcome')}, {user.full_name}
          </h1>
          <div className="flex items-center justify-between mt-2">
            <p className="text-gray-600 dark:text-gray-400">
              {language === 'ar' ? `الدور: ${user.role}` : `Role: ${user.role}`}
            </p>
            {user.role === 'admin' && (
              <Link to="/analytics">
                <Button className="bg-neural-purple hover:bg-neural-purple/80 text-white" data-testid="analytics-btn">
                  <BarChart3 className="w-4 h-4 me-2" />
                  {language === 'ar' ? 'التحليلات المتقدمة' : 'Advanced Analytics'}
                </Button>
              </Link>
            )}
          </div>
        </div>

        {user.role === 'admin' && stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="admin-stats">
            <Card className="p-6 bg-white/80 dark:bg-[#121212]/80 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {language === 'ar' ? 'إجمالي المستخدمين' : 'Total Users'}
                  </p>
                  <p className="text-3xl font-bold mt-2">{stats.total_users}</p>
                </div>
                <User className="w-8 h-8 text-qatar-maroon" />
              </div>
            </Card>
            <Card className="p-6 bg-white/80 dark:bg-[#121212]/80 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {language === 'ar' ? 'إجمالي الطلبات' : 'Total Submissions'}
                  </p>
                  <p className="text-3xl font-bold mt-2">{stats.total_submissions}</p>
                </div>
                <FileText className="w-8 h-8 text-neural-purple" />
              </div>
            </Card>
            <Card className="p-6 bg-white/80 dark:bg-[#121212]/80 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {language === 'ar' ? 'قيد المراجعة' : 'Pending Review'}
                  </p>
                  <p className="text-3xl font-bold mt-2">{stats.pending_submissions}</p>
                </div>
                <Bell className="w-8 h-8 text-data-cyan" />
              </div>
            </Card>
            <Card className="p-6 bg-white/80 dark:bg-[#121212]/80 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {language === 'ar' ? 'مقبول' : 'Accepted'}
                  </p>
                  <p className="text-3xl font-bold mt-2">{stats.accepted_submissions}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-dune" />
              </div>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md" data-testid="submissions-card">
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-2xl font-semibold ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                  {user.role === 'participant' ? t('dashboard.my_submissions') : language === 'ar' ? 'الطلبات' : 'Submissions'}
                </h2>
                {user.role === 'participant' && (
                  <Link to="/submission/new">
                    <Button data-testid="new-submission-btn" className="bg-qatar-maroon hover:bg-qatar-maroon-dark text-white">
                      <Plus className="w-4 h-4 me-2" />
                      {t('dashboard.new_submission')}
                    </Button>
                  </Link>
                )}
              </div>
              {dataLoading ? (
                <p>{t('common.loading')}</p>
              ) : submissions.length > 0 ? (
                <div className="space-y-4">
                  {submissions.map((submission) => (
                    <div
                      key={submission.id}
                      className="p-4 border border-gray-200 dark:border-white/10 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{submission.title}</h3>
                          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1 line-clamp-2">
                            {submission.description}
                          </p>
                          <div className="mt-2">
                            <span className={getStatusBadgeClass(submission.status)}>
                              {submission.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    {language === 'ar' ? 'لا توجد طلبات بعد' : 'No submissions yet'}
                  </p>
                </div>
              )}
            </Card>
          </div>

          {user.role === 'participant' && (
            <div>
              <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md" data-testid="notifications-card">
                <h2 className={`text-2xl font-semibold mb-6 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                  {t('dashboard.notifications')}
                </h2>
                {dataLoading ? (
                  <p>{t('common.loading')}</p>
                ) : notifications.length > 0 ? (
                  <div className="space-y-4">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-3 rounded-lg border ${
                          notification.is_read
                            ? 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                            : 'bg-qatar-maroon/5 border-qatar-maroon/20'
                        }`}
                      >
                        <p className="font-medium text-sm">
                          {language === 'ar' ? notification.title_ar : notification.title_en}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          {language === 'ar' ? notification.message_ar : notification.message_en}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Bell className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      {language === 'ar' ? 'لا توجد إشعارات' : 'No notifications'}
                    </p>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;