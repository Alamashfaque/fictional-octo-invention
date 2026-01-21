import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import { Toaster } from './components/ui/sonner';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import i18n from './i18n';
import Header from './components/Header';
import Footer from './components/Footer';
import ChatBot from './components/ChatBot';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import AnalyticsPage from './pages/AnalyticsPage';
import './App.css';

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="App min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/competitions" element={<CompetitionsPage />} />
                  <Route path="/news" element={<NewsPage />} />
                  <Route path="/faq" element={<FAQPage />} />
                </Routes>
              </main>
              <Footer />
              <ChatBot />
              <Toaster position="top-center" richColors />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </I18nextProvider>
  );
}

const AboutPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-6">About Gulf Youth Challenge</h1>
      <p className="text-lg text-gray-700 dark:text-gray-300">
        The Gulf Youth Challenge is a regional initiative designed to empower young people across the GCC countries
        in the fields of data analysis, statistics, and artificial intelligence.
      </p>
    </div>
  );
};

const CompetitionsPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-6">Competitions</h1>
      <p className="text-lg text-gray-700 dark:text-gray-300">
        Explore our current and upcoming competitions. Join the challenge and showcase your skills!
      </p>
    </div>
  );
};

const NewsPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-6">News & Announcements</h1>
      <p className="text-lg text-gray-700 dark:text-gray-300">
        Stay updated with the latest news and announcements about the Gulf Youth Challenge.
      </p>
    </div>
  );
};

const FAQPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold mb-6">Frequently Asked Questions</h1>
      <div className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold mb-2">Who can participate?</h3>
          <p className="text-gray-700 dark:text-gray-300">
            Youth from GCC countries (Bahrain, Kuwait, Oman, Qatar, Saudi Arabia, UAE) aged 18-35.
          </p>
        </div>
        <div>
          <h3 className="text-xl font-semibold mb-2">How do I register?</h3>
          <p className="text-gray-700 dark:text-gray-300">
            Click on the 'Register Now' button and fill out the registration form with your details.
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;