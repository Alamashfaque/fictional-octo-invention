import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Navigate } from 'react-router-dom';
import { Card } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, Users, FileText, Award, Globe, Calendar } from 'lucide-react';
import api from '../utils/api';

const COLORS = ['#8A1538', '#8067a4', '#00D4FF', '#A29475', '#10b981', '#f59e0b'];

const AnalyticsPage = () => {
  const { user, loading } = useAuth();
  const { language } = useLanguage();
  const [overview, setOverview] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [countryData, setCountryData] = useState([]);
  const [engagement, setEngagement] = useState(null);
  const [scores, setScores] = useState(null);
  const [performance, setPerformance] = useState([]);
  const [topPerformers, setTopPerformers] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchAllAnalytics();
    }
  }, [user]);

  const fetchAllAnalytics = async () => {
    try {
      const [
        overviewRes,
        timelineRes,
        countryRes,
        engagementRes,
        scoresRes,
        performanceRes,
        topPerformersRes
      ] = await Promise.all([
        api.get('/analytics/overview'),
        api.get('/analytics/submissions-timeline'),
        api.get('/analytics/submissions-by-country'),
        api.get('/analytics/user-engagement'),
        api.get('/analytics/evaluation-scores'),
        api.get('/analytics/competition-performance'),
        api.get('/analytics/top-performers')
      ]);

      setOverview(overviewRes.data);
      setTimeline(timelineRes.data.timeline);
      setCountryData(countryRes.data.data);
      setEngagement(engagementRes.data);
      setScores(scoresRes.data);
      setPerformance(performanceRes.data.performance);
      setTopPerformers(topPerformersRes.data.top_performers);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setDataLoading(false);
    }
  };

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  const StatCard = ({ icon: Icon, title, value, subtitle, color }) => (
    <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md hover:shadow-xl transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{title}</p>
          <p className={`text-3xl font-bold mb-2 ${color}`}>{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg bg-gradient-to-br ${color} bg-opacity-10`}>
          <Icon className="w-6 h-6" style={{ color: color.replace('text-', '') }} />
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-qatar-maroon/5 via-transparent to-neural-purple/5">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className={`text-3xl font-bold ${language === 'ar' ? 'font-cairo' : 'font-space'}`} data-testid="analytics-title">
            {language === 'ar' ? 'لوحة التحليلات المتقدمة' : 'Advanced Analytics Dashboard'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {language === 'ar' 
              ? 'رؤى شاملة حول أداء المنصة والمشاركين'
              : 'Comprehensive insights into platform performance and participants'}
          </p>
        </div>

        {overview && (
          <>
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="overview-stats">
              <StatCard
                icon={Users}
                title={language === 'ar' ? 'إجمالي المستخدمين' : 'Total Users'}
                value={overview.users.total}
                subtitle={`${overview.users.recent_30_days} ${language === 'ar' ? 'جديد (30 يوم)' : 'new (30 days)'}`}
                color="text-qatar-maroon"
              />
              <StatCard
                icon={FileText}
                title={language === 'ar' ? 'إجمالي الطلبات' : 'Total Submissions'}
                value={overview.submissions.total}
                subtitle={`${overview.submissions.recent_30_days} ${language === 'ar' ? 'جديد (30 يوم)' : 'new (30 days)'}`}
                color="text-neural-purple"
              />
              <StatCard
                icon={TrendingUp}
                title={language === 'ar' ? 'المستخدمون النشطون' : 'Active Users'}
                value={overview.users.active}
                subtitle={`${Math.round((overview.users.active / overview.users.total) * 100)}% ${language === 'ar' ? 'من الإجمالي' : 'of total'}`}
                color="text-data-cyan"
              />
              <StatCard
                icon={Award}
                title={language === 'ar' ? 'معدل القبول' : 'Acceptance Rate'}
                value={`${overview.submissions.by_status.find(s => s._id === 'accepted')?.count || 0}`}
                subtitle={`${Math.round(((overview.submissions.by_status.find(s => s._id === 'accepted')?.count || 0) / overview.submissions.total) * 100)}%`}
                color="text-dune"
              />
            </div>

            {/* Tabs for Different Analytics Views */}
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 bg-white dark:bg-[#121212] p-1 rounded-lg">
                <TabsTrigger value="overview" data-testid="tab-overview">
                  {language === 'ar' ? 'نظرة عامة' : 'Overview'}
                </TabsTrigger>
                <TabsTrigger value="submissions" data-testid="tab-submissions">
                  {language === 'ar' ? 'الطلبات' : 'Submissions'}
                </TabsTrigger>
                <TabsTrigger value="geographic" data-testid="tab-geographic">
                  {language === 'ar' ? 'جغرافي' : 'Geographic'}
                </TabsTrigger>
                <TabsTrigger value="performance" data-testid="tab-performance">
                  {language === 'ar' ? 'الأداء' : 'Performance'}
                </TabsTrigger>
                <TabsTrigger value="engagement" data-testid="tab-engagement">
                  {language === 'ar' ? 'التفاعل' : 'Engagement'}
                </TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                    <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                      {language === 'ar' ? 'المستخدمون حسب الدور' : 'Users by Role'}
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={overview.users.by_role.map(r => ({ name: r._id, value: r.count }))}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {overview.users.by_role.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>

                  <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                    <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                      {language === 'ar' ? 'الطلبات حسب الحالة' : 'Submissions by Status'}
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={overview.submissions.by_status.map(s => ({ status: s._id, count: s.count }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="status" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#8A1538" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </div>
              </TabsContent>

              {/* Submissions Tab */}
              <TabsContent value="submissions" className="space-y-6">
                <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                  <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                    {language === 'ar' ? 'الطلبات على مدار الوقت (آخر 30 يوم)' : 'Submissions Over Time (Last 30 Days)'}
                  </h3>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={timeline.map(t => ({ date: t._id, submissions: t.count }))}>
                      <defs>
                        <linearGradient id="colorSubmissions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8A1538" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8A1538" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="submissions" stroke="#8A1538" fillOpacity={1} fill="url(#colorSubmissions)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card>
              </TabsContent>

              {/* Geographic Tab */}
              <TabsContent value="geographic" className="space-y-6">
                <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                  <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                    {language === 'ar' ? 'الطلبات حسب الدولة' : 'Submissions by Country'}
                  </h3>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={countryData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="country" type="category" width={100} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="submitted" stackId="a" fill="#8067a4" name={language === 'ar' ? 'مقدم' : 'Submitted'} />
                      <Bar dataKey="accepted" stackId="a" fill="#10b981" name={language === 'ar' ? 'مقبول' : 'Accepted'} />
                      <Bar dataKey="rejected" stackId="a" fill="#ef4444" name={language === 'ar' ? 'مرفوض' : 'Rejected'} />
                    </BarChart>
                  </ResponsiveContainer>
                </Card>

                {engagement && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                      <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                        {language === 'ar' ? 'المستخدمون حسب الجنسية' : 'Users by Nationality'}
                      </h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={engagement.by_nationality.map(n => ({ nationality: n._id || 'Unknown', count: n.count }))}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="nationality" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="count" fill="#00D4FF" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Card>

                    <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                      <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                        {language === 'ar' ? 'توزيع حسب الجنس' : 'Gender Distribution'}
                      </h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={engagement.by_gender.map(g => ({ name: g._id || 'Unknown', value: g.count }))}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {engagement.by_gender.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </Card>
                  </div>
                )}
              </TabsContent>

              {/* Performance Tab */}
              <TabsContent value="performance" className="space-y-6">
                {scores && scores.average_scores.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                      <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                        {language === 'ar' ? 'متوسط الدرجات حسب المعيار' : 'Average Scores by Criteria'}
                      </h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={scores.average_scores}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="criterion" />
                          <YAxis domain={[0, 10]} />
                          <Tooltip />
                          <Bar dataKey="average" fill="#A29475" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Card>

                    <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                      <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                        {language === 'ar' ? 'توزيع الدرجات' : 'Score Distribution'}
                      </h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={scores.score_distribution}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="range" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="count" fill="#8067a4" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Card>
                  </div>
                )}

                {performance.length > 0 && (
                  <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                    <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                      {language === 'ar' ? 'أداء المسابقات' : 'Competition Performance'}
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={performance}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="competition" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="total" stroke="#8A1538" strokeWidth={2} name={language === 'ar' ? 'الإجمالي' : 'Total'} />
                        <Line type="monotone" dataKey="accepted" stroke="#10b981" strokeWidth={2} name={language === 'ar' ? 'مقبول' : 'Accepted'} />
                        <Line type="monotone" dataKey="acceptance_rate" stroke="#00D4FF" strokeWidth={2} name={language === 'ar' ? 'معدل القبول %' : 'Acceptance Rate %'} />
                      </LineChart>
                    </ResponsiveContainer>
                  </Card>
                )}

                {topPerformers.length > 0 && (
                  <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                    <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                      {language === 'ar' ? 'أفضل 10 مشاريع' : 'Top 10 Projects'}
                    </h3>
                    <div className="space-y-3">
                      {topPerformers.map((performer, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-qatar-maroon/5 to-transparent rounded-lg border border-gray-200 dark:border-white/10">
                          <div className="flex items-center space-x-3 rtl:space-x-reverse">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                              index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-700' : 'bg-qatar-maroon'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-semibold">{performer.title}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {performer.user_name} • {performer.country}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-qatar-maroon">
                              {performer.avg_score?.toFixed(2) || 'N/A'}
                            </p>
                            <p className="text-xs text-gray-500">{language === 'ar' ? 'متوسط الدرجة' : 'Avg Score'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </TabsContent>

              {/* Engagement Tab */}
              <TabsContent value="engagement" className="space-y-6">
                {engagement && (
                  <Card className="p-6 bg-white/90 dark:bg-[#121212]/90 backdrop-blur-md">
                    <h3 className={`text-xl font-semibold mb-4 ${language === 'ar' ? 'font-cairo' : 'font-space'}`}>
                      {language === 'ar' ? 'حالة المستخدمين' : 'User Status'}
                    </h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <PieChart>
                        <Pie
                          data={engagement.active_vs_inactive}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent, value }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                          outerRadius={150}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {engagement.active_vs_inactive.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#ef4444'} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
};

export default AnalyticsPage;
