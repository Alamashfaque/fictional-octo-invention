# Gulf Youth Challenge - Data Challenge Portal

## Project Overview

A comprehensive web portal for the Gulf Youth Challenge - Data Challenge initiative by the Ministry of Sports and Youth in Qatar. This platform empowers GCC youth in data analysis, statistics, and artificial intelligence through competitions and collaboration.

## Features Implemented

### Core Functionalities

#### 1. **Multi-Language Support**
- Arabic (RTL) as default language
- English (LTR) with seamless switching
- Complete i18n implementation

#### 2. **Authentication System**
- User registration with comprehensive form
- Email/password login
- Two-Factor Authentication (2FA/OTP) for all users
- JWT-based secure authentication
- Role-based access control (Participant, Admin, Scouting, Screening, Judge)

#### 3. **User Roles & Permissions**
- **Participant**: Submit projects, track status, view notifications
- **Admin**: Full system control, user management, competition setup, analytics
- **Scouting/Screening**: Review and filter applications
- **Judge**: Evaluate submissions with scoring criteria

#### 4. **Competition Management**
- Create annual competition editions
- Define tracks/categories
- Set deadlines and timelines
- Manage prizes and awards

#### 5. **Submission Workflow**
- Multi-stage submission process (Draft → Submit → Screening → Evaluation → Judging)
- File upload support (ID documents, project files, videos, presentations)
- Status tracking and notifications
- Anonymous judging capability

#### 6. **AI-Powered Chatbot**
- Bilingual support (Arabic/English)
- Real-time responses using GPT-5.2
- Contextual conversations with history
- Instant help for common queries

#### 7. **Admin Dashboard**
- Real-time statistics and analytics
- User management (add, edit, assign roles, block/unblock)
- Submission review and assignment
- Reporting and data export

#### 7a. **Advanced Analytics Dashboard** ⭐ NEW
- **Overview Statistics**: Real-time metrics on users, submissions, and performance
- **Timeline Analysis**: Submission trends over last 30 days with area charts
- **Geographic Insights**: Country-wise participation with stacked bar charts  
- **Performance Metrics**: Evaluation scores, top performers with leaderboard
- **Engagement Analytics**: User demographics and activity patterns
- **7 Analytics Endpoints**: Comprehensive data aggregation
- **Beautiful Visualizations**: 10+ chart types (Pie, Bar, Line, Area) using Recharts
- **Bilingual Charts**: All labels in Arabic and English
- **Admin-Only Access**: Secure role-based analytics dashboard

#### 8. **Content Management System (CMS)**
- Create and manage pages, news, and FAQs
- Bilingual content support
- Publish/unpublish functionality

#### 9. **Notifications System**
- Real-time notifications for users
- Email simulation for testing
- Status updates on submissions

#### 10. **File Management**
- MongoDB GridFS for file storage
- Support for multiple file types
- Secure upload/download

#### 11. **Support System**
- Support ticket creation
- Two-way communication
- Technical support page

### Design Implementation

#### **Heritage Intelligence Design Theme**
- Qatar Maroon (#8A1538) as primary brand color
- Neural Purple (#8067a4) for AI-related elements
- Glass-morphism effects with backdrop blur
- Responsive Bento grid layouts
- Professional government branding

#### **Typography**
- Space Grotesk for English headings
- Cairo for Arabic headings
- IBM Plex Sans for body text (both languages)

#### **Animations & Interactions**
- Framer Motion for smooth page transitions
- Hover effects and micro-interactions
- Scroll-triggered animations
- Loading states and skeleton screens

## Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB with Motor (async driver)
- **Authentication**: JWT tokens, Bcrypt password hashing
- **AI Integration**: Emergent LLM key with GPT-5.2
- **File Storage**: MongoDB GridFS

### Frontend
- **Framework**: React 19
- **Routing**: React Router v7
- **Styling**: Tailwind CSS with custom Qatar theme
- **UI Components**: Shadcn/UI (Radix UI primitives)
- **Internationalization**: i18next, react-i18next
- **Animations**: Framer Motion
- **Forms**: React Hook Form with Zod validation
- **HTTP Client**: Axios

### Key Libraries
- **emergentintegrations**: For AI chatbot (GPT-5.2)
- **python-jose**: JWT token handling
- **passlib**: Password hashing
- **react-quill**: Rich text editor for CMS
- **lucide-react**: Modern icon set
- **sonner**: Toast notifications

## Project Structure

```
/app/
├── backend/
│   ├── server.py              # Main FastAPI application
│   ├── requirements.txt       # Python dependencies
│   └── .env                   # Environment variables
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.js      # Navigation header
│   │   │   ├── Footer.js      # Footer component
│   │   │   ├── ChatBot.js     # AI chatbot
│   │   │   └── ui/            # Shadcn UI components
│   │   ├── pages/
│   │   │   ├── HomePage.js    # Landing page
│   │   │   ├── LoginPage.js   # Login with 2FA
│   │   │   ├── RegisterPage.js # Registration form
│   │   │   └── DashboardPage.js # User dashboard
│   │   ├── context/
│   │   │   ├── AuthContext.js # Authentication state
│   │   │   └── LanguageContext.js # Language switching
│   │   ├── utils/
│   │   │   └── api.js         # Axios instance with interceptors
│   │   ├── i18n.js            # i18n configuration
│   │   ├── App.js             # Main app component
│   │   ├── App.css            # Global styles
│   │   └── index.css          # Tailwind & custom CSS
│   ├── package.json           # Node dependencies
│   └── tailwind.config.js     # Tailwind configuration
│
└── design_guidelines.json      # Design system specifications
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - Login (returns 2FA requirement)
- `POST /api/auth/verify-2fa` - Verify 2FA code and get JWT token
- `GET /api/auth/me` - Get current user info

### User Management
- `GET /api/users` - List all users (Admin only)
- `PUT /api/users/{user_id}/role` - Update user role
- `PUT /api/users/{user_id}/status` - Toggle user active status

### Competitions
- `GET /api/competitions` - List all competitions
- `GET /api/competitions/active` - Get active competition
- `POST /api/competitions` - Create competition (Admin only)
- `PUT /api/competitions/{id}` - Update competition

### Submissions
- `POST /api/submissions` - Create submission
- `GET /api/submissions/my` - Get user's submissions
- `GET /api/submissions` - Get all submissions (filtered by role)
- `PUT /api/submissions/{id}` - Update submission
- `PUT /api/submissions/{id}/status` - Update submission status

### Files
- `POST /api/files/upload` - Upload file to GridFS
- `GET /api/files/{file_id}` - Download file

### Evaluations
- `POST /api/evaluations` - Submit evaluation (Judge only)
- `GET /api/evaluations/submission/{id}` - Get submission evaluations

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/{id}/read` - Mark as read

### CMS
- `POST /api/cms/content` - Create content (Admin only)
- `GET /api/cms/content` - List content
- `GET /api/cms/content/{slug}` - Get content by slug
- `PUT /api/cms/content/{id}` - Update content

### Chatbot
- `POST /api/chat` - Send message to AI chatbot

### Support
- `POST /api/support/tickets` - Create support ticket
- `GET /api/support/tickets` - List tickets

### Dashboard
- `GET /api/dashboard/stats` - Get statistics (Admin only)

## Environment Variables

### Backend (.env)
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
EMERGENT_LLM_KEY=sk-emergent-425092cB0CfA020849
JWT_SECRET=gulf_youth_award_jwt_secret_key_2025_secure_random_string
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
```

### Frontend (.env)
```env
REACT_APP_BACKEND_URL=https://portal-publisher.preview.emergentagent.com
WDS_SOCKET_PORT=443
ENABLE_HEALTH_CHECK=false
```

## Database Models

### Collections
1. **users** - User accounts with roles and authentication
2. **competitions** - Competition details and configurations
3. **submissions** - Project submissions from participants
4. **evaluations** - Judge scores and feedback
5. **notifications** - User notifications
6. **chat_messages** - AI chatbot conversation history
7. **cms_content** - CMS pages, news, and FAQs
8. **support_tickets** - Support requests and responses
9. **fs.files** - GridFS file metadata
10. **fs.chunks** - GridFS file data chunks

## Security Features

1. **Password Security**: Bcrypt hashing with salt
2. **JWT Authentication**: Secure token-based auth with expiration
3. **Two-Factor Authentication**: OTP codes sent via email
4. **Role-Based Access Control**: Granular permissions per role
5. **CORS Configuration**: Controlled cross-origin requests
6. **Input Validation**: Pydantic models for request validation
7. **SQL Injection Prevention**: NoSQL (MongoDB) with parameterized queries
8. **XSS Protection**: React's built-in escaping

## Accessibility Features

1. **RTL/LTR Support**: Full bidirectional text support
2. **Keyboard Navigation**: All interactive elements accessible via keyboard
3. **ARIA Labels**: Proper labeling for screen readers
4. **Color Contrast**: High contrast ratios for text readability
5. **Focus States**: Visible focus indicators
6. **Responsive Design**: Mobile-friendly across all devices
7. **data-testid Attributes**: For automated testing and accessibility tools

## Testing

The portal has been tested for:
- Homepage rendering (Arabic and English)
- Language switching functionality
- Login and registration flows
- 2FA verification process
- Responsive design across viewports
- Navigation and routing
- ChatBot interaction

## Future Enhancements

1. **Email Integration**: Replace simulation with real email service (SendGrid/Resend)
2. **SMS Integration**: Twilio for SMS notifications
3. **Advanced Analytics**: Detailed reporting with charts
4. **Document Export**: PDF generation for reports
5. **Advanced Search**: Full-text search across submissions
6. **Social Sharing**: Share achievements on social media
7. **Mobile App**: React Native mobile application
8. **Video Interviews**: Integration for remote judging
9. **Automated Archiving**: Scheduled archiving of competitions
10. **Multi-Tenancy**: Support for other GCC countries to host their own instances

## License

© 2025 Ministry of Sports and Youth - State of Qatar. All Rights Reserved.

## Support

For technical support or inquiries, please use the in-portal support system or contact the development team.