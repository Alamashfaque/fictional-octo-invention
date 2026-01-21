from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File, Form, Body
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorGridFSBucket
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
import os
import logging
import uuid
import random
import io
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'test_database')]
fs_bucket = AsyncIOMotorGridFSBucket(db)

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get('ACCESS_TOKEN_EXPIRE_MINUTES', 1440))

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ========================= MODELS =========================

class UserRole(str):
    PARTICIPANT = "participant"
    ADMIN = "admin"
    SCOUTING = "scouting"
    SCREENING = "screening"
    JUDGE = "judge"


class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    full_name: str
    password_hash: str = ""
    role: str = UserRole.PARTICIPANT
    is_verified: bool = False
    is_active: bool = True
    date_of_birth: Optional[str] = None
    gender: Optional[str] = None
    id_number: Optional[str] = None
    country: Optional[str] = None
    nationality: Optional[str] = None
    phone: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    two_fa_code: Optional[str] = None
    two_fa_expiry: Optional[str] = None


class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    date_of_birth: str
    gender: str
    id_number: str
    country: str
    nationality: str
    phone: str
    terms_accepted: bool


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TwoFAVerify(BaseModel):
    email: EmailStr
    code: str


class Competition(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    year: int
    name_ar: str
    name_en: str
    description_ar: str
    description_en: str
    is_active: bool = True
    registration_start: str
    registration_end: str
    submission_end: str
    judging_end: str
    tracks: List[Dict[str, Any]] = []
    prizes: List[Dict[str, Any]] = []
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Submission(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    competition_id: str
    user_id: str
    track_id: str
    title: str
    description: str
    objectives: str
    tools: str
    beneficiaries: str
    status: str = "draft"  # draft, submitted, screening, accepted, rejected, evaluation, judging, winner
    files: List[Dict[str, str]] = []  # {file_id, file_name, file_type}
    submitted_at: Optional[str] = None
    screening_notes: Optional[str] = None
    screening_by: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Evaluation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    submission_id: str
    judge_id: str
    scores: Dict[str, float]  # criteria: score
    comments: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title_ar: str
    title_en: str
    message_ar: str
    message_en: str
    is_read: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    user_id: Optional[str] = None
    message: str
    response: str
    language: str = "ar"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class CMSContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    slug: str
    title_ar: str
    title_en: str
    content_ar: str
    content_en: str
    type: str = "page"  # page, news, faq
    is_published: bool = True
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class SupportTicket(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    subject: str
    message: str
    status: str = "open"  # open, in_progress, resolved
    responses: List[Dict[str, Any]] = []
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ========================= HELPER FUNCTIONS =========================

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password):
    return pwd_context.hash(password)


def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
        
        user_doc = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user_doc is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        
        return User(**user_doc)
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")


def generate_2fa_code():
    return str(random.randint(100000, 999999))


async def send_email_simulation(to_email: str, subject: str, body: str):
    """Simulate sending email - logs to console"""
    logger.info(f"[EMAIL SIMULATION] To: {to_email}, Subject: {subject}, Body: {body}")
    return True


# ========================= AUTH ROUTES =========================

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        password_hash=get_password_hash(user_data.password),
        date_of_birth=user_data.date_of_birth,
        gender=user_data.gender,
        id_number=user_data.id_number,
        country=user_data.country,
        nationality=user_data.nationality,
        phone=user_data.phone,
        role=UserRole.PARTICIPANT,
        is_verified=True  # Auto-verify for simplicity
    )
    
    await db.users.insert_one(user.model_dump())
    await send_email_simulation(user.email, "Welcome to Gulf Youth Challenge", f"Welcome {user.full_name}!")
    
    return {"message": "Registration successful", "user_id": user.id}


@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc or not verify_password(credentials.password, user_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user = User(**user_doc)
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is inactive")
    
    # Generate 2FA code
    two_fa_code = generate_2fa_code()
    two_fa_expiry = (datetime.now(timezone.utc) + timedelta(minutes=10)).isoformat()
    
    await db.users.update_one(
        {"id": user.id},
        {"$set": {"two_fa_code": two_fa_code, "two_fa_expiry": two_fa_expiry}}
    )
    
    await send_email_simulation(user.email, "2FA Code", f"Your 2FA code is: {two_fa_code}")
    
    return {"message": "2FA code sent", "requires_2fa": True, "email": user.email}


@api_router.post("/auth/verify-2fa")
async def verify_2fa(data: TwoFAVerify):
    user_doc = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = User(**user_doc)
    
    if not user.two_fa_code or user.two_fa_code != data.code:
        raise HTTPException(status_code=401, detail="Invalid 2FA code")
    
    if user.two_fa_expiry and datetime.fromisoformat(user.two_fa_expiry) < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="2FA code expired")
    
    # Clear 2FA code
    await db.users.update_one(
        {"id": user.id},
        {"$set": {"two_fa_code": None, "two_fa_expiry": None}}
    )
    
    # Generate token
    access_token = create_access_token({"sub": user.id, "email": user.email, "role": user.role})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role
        }
    }


@api_router.get("/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user


# ========================= USER MANAGEMENT =========================

@api_router.get("/users")
async def get_users(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return users


@api_router.put("/users/{user_id}/role")
async def update_user_role(user_id: str, role: str = Body(..., embed=True), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    await db.users.update_one({"id": user_id}, {"$set": {"role": role}})
    return {"message": "User role updated"}


@api_router.put("/users/{user_id}/status")
async def toggle_user_status(user_id: str, is_active: bool = Body(..., embed=True), current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    await db.users.update_one({"id": user_id}, {"$set": {"is_active": is_active}})
    return {"message": "User status updated"}


# ========================= COMPETITION MANAGEMENT =========================

@api_router.post("/competitions")
async def create_competition(competition: Competition, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    await db.competitions.insert_one(competition.model_dump())
    return competition


@api_router.get("/competitions")
async def get_competitions():
    competitions = await db.competitions.find({}, {"_id": 0}).to_list(100)
    return competitions


@api_router.get("/competitions/active")
async def get_active_competition():
    competition = await db.competitions.find_one({"is_active": True}, {"_id": 0})
    if not competition:
        raise HTTPException(status_code=404, detail="No active competition")
    return competition


@api_router.put("/competitions/{competition_id}")
async def update_competition(competition_id: str, competition: Competition, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    await db.competitions.update_one({"id": competition_id}, {"$set": competition.model_dump()})
    return competition


# ========================= SUBMISSION MANAGEMENT =========================

@api_router.post("/submissions")
async def create_submission(submission: Submission, current_user: User = Depends(get_current_user)):
    submission.user_id = current_user.id
    await db.submissions.insert_one(submission.model_dump())
    return submission


@api_router.get("/submissions/my")
async def get_my_submissions(current_user: User = Depends(get_current_user)):
    submissions = await db.submissions.find({"user_id": current_user.id}, {"_id": 0}).to_list(100)
    return submissions


@api_router.get("/submissions")
async def get_all_submissions(status: Optional[str] = None, current_user: User = Depends(get_current_user)):
    if current_user.role not in [UserRole.ADMIN, UserRole.SCOUTING, UserRole.SCREENING, UserRole.JUDGE]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    query = {}
    if status:
        query["status"] = status
    
    submissions = await db.submissions.find(query, {"_id": 0}).to_list(1000)
    
    # Get user info for each submission
    for sub in submissions:
        user = await db.users.find_one({"id": sub["user_id"]}, {"_id": 0, "password_hash": 0})
        sub["user"] = user
    
    return submissions


@api_router.put("/submissions/{submission_id}")
async def update_submission(submission_id: str, submission: Submission, current_user: User = Depends(get_current_user)):
    existing = await db.submissions.find_one({"id": submission_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    if existing["user_id"] != current_user.id and current_user.role == UserRole.PARTICIPANT:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await db.submissions.update_one({"id": submission_id}, {"$set": submission.model_dump()})
    return submission


@api_router.put("/submissions/{submission_id}/status")
async def update_submission_status(
    submission_id: str,
    status: str = Body(..., embed=True),
    notes: Optional[str] = Body(None, embed=True),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in [UserRole.ADMIN, UserRole.SCOUTING, UserRole.SCREENING]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    update_data = {"status": status, "screening_by": current_user.id}
    if notes:
        update_data["screening_notes"] = notes
    
    await db.submissions.update_one({"id": submission_id}, {"$set": update_data})
    
    # Send notification to user
    submission = await db.submissions.find_one({"id": submission_id}, {"_id": 0})
    notification = Notification(
        user_id=submission["user_id"],
        title_ar="تحديث على طلبك",
        title_en="Update on your application",
        message_ar=f"تم تحديث حالة طلبك إلى: {status}",
        message_en=f"Your application status has been updated to: {status}"
    )
    await db.notifications.insert_one(notification.model_dump())
    
    return {"message": "Status updated"}


# ========================= FILE UPLOAD =========================

@api_router.post("/files/upload")
async def upload_file(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    contents = await file.read()
    file_id = await fs_bucket.upload_from_stream(
        file.filename,
        io.BytesIO(contents),
        metadata={"user_id": current_user.id, "content_type": file.content_type}
    )
    
    return {"file_id": str(file_id), "filename": file.filename}


@api_router.get("/files/{file_id}")
async def download_file(file_id: str):
    from bson import ObjectId
    from fastapi.responses import StreamingResponse
    
    try:
        grid_out = await fs_bucket.open_download_stream(ObjectId(file_id))
        contents = await grid_out.read()
        
        return StreamingResponse(
            io.BytesIO(contents),
            media_type=grid_out.metadata.get("content_type", "application/octet-stream"),
            headers={"Content-Disposition": f"attachment; filename={grid_out.filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=404, detail="File not found")


# ========================= EVALUATION =========================

@api_router.post("/evaluations")
async def create_evaluation(evaluation: Evaluation, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.JUDGE:
        raise HTTPException(status_code=403, detail="Judge access required")
    
    evaluation.judge_id = current_user.id
    await db.evaluations.insert_one(evaluation.model_dump())
    return evaluation


@api_router.get("/evaluations/submission/{submission_id}")
async def get_submission_evaluations(submission_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role not in [UserRole.ADMIN, UserRole.JUDGE]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    evaluations = await db.evaluations.find({"submission_id": submission_id}, {"_id": 0}).to_list(100)
    return evaluations


# ========================= NOTIFICATIONS =========================

@api_router.get("/notifications")
async def get_notifications(current_user: User = Depends(get_current_user)):
    notifications = await db.notifications.find({"user_id": current_user.id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return notifications


@api_router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, current_user: User = Depends(get_current_user)):
    await db.notifications.update_one({"id": notification_id, "user_id": current_user.id}, {"$set": {"is_read": True}})
    return {"message": "Notification marked as read"}


# ========================= CMS =========================

@api_router.post("/cms/content")
async def create_content(content: CMSContent, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    await db.cms_content.insert_one(content.model_dump())
    return content


@api_router.get("/cms/content")
async def get_all_content(content_type: Optional[str] = None):
    query = {"is_published": True}
    if content_type:
        query["type"] = content_type
    
    contents = await db.cms_content.find(query, {"_id": 0}).to_list(100)
    return contents


@api_router.get("/cms/content/{slug}")
async def get_content_by_slug(slug: str):
    content = await db.cms_content.find_one({"slug": slug, "is_published": True}, {"_id": 0})
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")
    return content


@api_router.put("/cms/content/{content_id}")
async def update_content(content_id: str, content: CMSContent, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    content.updated_at = datetime.now(timezone.utc).isoformat()
    await db.cms_content.update_one({"id": content_id}, {"$set": content.model_dump()})
    return content


# ========================= AI CHATBOT =========================

@api_router.post("/chat")
async def chat_with_bot(message: str = Body(..., embed=True), language: str = Body("ar", embed=True), session_id: str = Body(..., embed=True)):
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        
        system_message = """You are a helpful assistant for the Gulf Youth Challenge - Data Challenge portal.
        You help participants with questions about:
        - Competition details and requirements
        - Registration process
        - Submission guidelines
        - Evaluation criteria
        - Technical support
        
        Always be polite, professional, and provide accurate information.
        If you don't know something, direct users to contact support."""
        
        if language == "ar":
            system_message = """أنت مساعد مفيد لبوابة جائزة الشباب الخليجي - تحدي البيانات.
            تساعد المشاركين في الأسئلة المتعلقة بـ:
            - تفاصيل المسابقة ومتطلباتها
            - عملية التسجيل
            - إرشادات التقديم
            - معايير التقييم
            - الدعم الفني
            
            كن دائمًا مهذبًا ومحترفًا وقدم معلومات دقيقة.
            إذا كنت لا تعرف شيئًا، وجه المستخدمين للاتصال بالدعم."""
        
        chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message=system_message
        ).with_model("openai", "gpt-5.2")
        
        user_message = UserMessage(text=message)
        response = await chat.send_message(user_message)
        
        # Save chat history
        chat_record = ChatMessage(
            session_id=session_id,
            message=message,
            response=response,
            language=language
        )
        await db.chat_messages.insert_one(chat_record.model_dump())
        
        return {"response": response}
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Chat service error: {str(e)}")


# ========================= SUPPORT TICKETS =========================

@api_router.post("/support/tickets")
async def create_ticket(ticket: SupportTicket, current_user: User = Depends(get_current_user)):
    ticket.user_id = current_user.id
    await db.support_tickets.insert_one(ticket.model_dump())
    return ticket


@api_router.get("/support/tickets")
async def get_tickets(current_user: User = Depends(get_current_user)):
    if current_user.role == UserRole.ADMIN:
        tickets = await db.support_tickets.find({}, {"_id": 0}).to_list(100)
    else:
        tickets = await db.support_tickets.find({"user_id": current_user.id}, {"_id": 0}).to_list(100)
    return tickets


# ========================= DASHBOARD STATS =========================

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    total_users = await db.users.count_documents({})
    total_submissions = await db.submissions.count_documents({})
    pending_submissions = await db.submissions.count_documents({"status": "submitted"})
    accepted_submissions = await db.submissions.count_documents({"status": "accepted"})
    
    # Submissions by country
    pipeline = [
        {
            "$lookup": {
                "from": "users",
                "localField": "user_id",
                "foreignField": "id",
                "as": "user"
            }
        },
        {"$unwind": "$user"},
        {
            "$group": {
                "_id": "$user.country",
                "count": {"$sum": 1}
            }
        }
    ]
    
    by_country = await db.submissions.aggregate(pipeline).to_list(100)
    
    return {
        "total_users": total_users,
        "total_submissions": total_submissions,
        "pending_submissions": pending_submissions,
        "accepted_submissions": accepted_submissions,
        "submissions_by_country": by_country
    }


@api_router.get("/analytics/overview")
async def get_analytics_overview(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # User statistics
    total_users = await db.users.count_documents({})
    active_users = await db.users.count_documents({"is_active": True})
    users_by_role = await db.users.aggregate([
        {"$group": {"_id": "$role", "count": {"$sum": 1}}}
    ]).to_list(100)
    
    # Submission statistics
    total_submissions = await db.submissions.count_documents({})
    submissions_by_status = await db.submissions.aggregate([
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]).to_list(100)
    
    # Recent activity (last 30 days)
    from datetime import timedelta
    thirty_days_ago = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()
    recent_users = await db.users.count_documents({"created_at": {"$gte": thirty_days_ago}})
    recent_submissions = await db.submissions.count_documents({"created_at": {"$gte": thirty_days_ago}})
    
    return {
        "users": {
            "total": total_users,
            "active": active_users,
            "by_role": users_by_role,
            "recent_30_days": recent_users
        },
        "submissions": {
            "total": total_submissions,
            "by_status": submissions_by_status,
            "recent_30_days": recent_submissions
        }
    }


@api_router.get("/analytics/submissions-timeline")
async def get_submissions_timeline(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get submissions grouped by date (last 30 days)
    from datetime import timedelta
    thirty_days_ago = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()
    
    pipeline = [
        {"$match": {"created_at": {"$gte": thirty_days_ago}}},
        {
            "$group": {
                "_id": {"$substr": ["$created_at", 0, 10]},
                "count": {"$sum": 1}
            }
        },
        {"$sort": {"_id": 1}}
    ]
    
    timeline = await db.submissions.aggregate(pipeline).to_list(100)
    
    return {"timeline": timeline}


@api_router.get("/analytics/submissions-by-country")
async def get_submissions_by_country(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    pipeline = [
        {
            "$lookup": {
                "from": "users",
                "localField": "user_id",
                "foreignField": "id",
                "as": "user"
            }
        },
        {"$unwind": "$user"},
        {
            "$group": {
                "_id": {
                    "country": "$user.country",
                    "status": "$status"
                },
                "count": {"$sum": 1}
            }
        },
        {"$sort": {"_id.country": 1}}
    ]
    
    by_country = await db.submissions.aggregate(pipeline).to_list(100)
    
    # Format data for frontend
    country_data = {}
    for item in by_country:
        country = item["_id"]["country"] or "Unknown"
        status = item["_id"]["status"]
        if country not in country_data:
            country_data[country] = {"country": country, "total": 0}
        country_data[country][status] = item["count"]
        country_data[country]["total"] += item["count"]
    
    return {"data": list(country_data.values())}


@api_router.get("/analytics/user-engagement")
async def get_user_engagement(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Users by nationality
    users_by_nationality = await db.users.aggregate([
        {"$group": {"_id": "$nationality", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]).to_list(100)
    
    # Users by gender
    users_by_gender = await db.users.aggregate([
        {"$group": {"_id": "$gender", "count": {"$sum": 1}}}
    ]).to_list(100)
    
    # Active vs inactive users
    active_count = await db.users.count_documents({"is_active": True})
    inactive_count = await db.users.count_documents({"is_active": False})
    
    return {
        "by_nationality": users_by_nationality,
        "by_gender": users_by_gender,
        "active_vs_inactive": [
            {"name": "Active", "value": active_count},
            {"name": "Inactive", "value": inactive_count}
        ]
    }


@api_router.get("/analytics/evaluation-scores")
async def get_evaluation_scores(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Average scores by criteria
    evaluations = await db.evaluations.find({}, {"_id": 0, "scores": 1}).to_list(1000)
    
    if not evaluations:
        return {"average_scores": [], "score_distribution": []}
    
    # Calculate averages
    criteria_totals = {}
    criteria_counts = {}
    
    for eval in evaluations:
        for criterion, score in eval.get("scores", {}).items():
            if criterion not in criteria_totals:
                criteria_totals[criterion] = 0
                criteria_counts[criterion] = 0
            criteria_totals[criterion] += score
            criteria_counts[criterion] += 1
    
    average_scores = [
        {"criterion": k, "average": criteria_totals[k] / criteria_counts[k]}
        for k in criteria_totals
    ]
    
    # Score distribution (0-2, 2-4, 4-6, 6-8, 8-10)
    score_ranges = {"0-2": 0, "2-4": 0, "4-6": 0, "6-8": 0, "8-10": 0}
    
    for eval in evaluations:
        for score in eval.get("scores", {}).values():
            if score <= 2:
                score_ranges["0-2"] += 1
            elif score <= 4:
                score_ranges["2-4"] += 1
            elif score <= 6:
                score_ranges["4-6"] += 1
            elif score <= 8:
                score_ranges["6-8"] += 1
            else:
                score_ranges["8-10"] += 1
    
    score_distribution = [{"range": k, "count": v} for k, v in score_ranges.items()]
    
    return {
        "average_scores": average_scores,
        "score_distribution": score_distribution
    }


@api_router.get("/analytics/competition-performance")
async def get_competition_performance(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get all competitions with submission counts
    competitions = await db.competitions.find({}, {"_id": 0}).to_list(100)
    
    performance = []
    for comp in competitions:
        comp_id = comp["id"]
        total_submissions = await db.submissions.count_documents({"competition_id": comp_id})
        accepted = await db.submissions.count_documents({"competition_id": comp_id, "status": "accepted"})
        rejected = await db.submissions.count_documents({"competition_id": comp_id, "status": "rejected"})
        pending = await db.submissions.count_documents({"competition_id": comp_id, "status": {"$in": ["submitted", "screening"]}})
        
        performance.append({
            "competition": comp.get("name_en", f"Competition {comp['year']}"),
            "year": comp["year"],
            "total": total_submissions,
            "accepted": accepted,
            "rejected": rejected,
            "pending": pending,
            "acceptance_rate": round((accepted / total_submissions * 100) if total_submissions > 0 else 0, 2)
        })
    
    return {"performance": performance}


@api_router.get("/analytics/top-performers")
async def get_top_performers(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get top submissions by average evaluation score
    pipeline = [
        {
            "$lookup": {
                "from": "evaluations",
                "localField": "id",
                "foreignField": "submission_id",
                "as": "evaluations"
            }
        },
        {"$match": {"evaluations": {"$ne": []}}},
        {
            "$addFields": {
                "avg_score": {
                    "$avg": {
                        "$map": {
                            "input": "$evaluations",
                            "as": "eval",
                            "in": {"$avg": {"$objectToArray": "$$eval.scores"}}
                        }
                    }
                }
            }
        },
        {"$sort": {"avg_score": -1}},
        {"$limit": 10},
        {
            "$lookup": {
                "from": "users",
                "localField": "user_id",
                "foreignField": "id",
                "as": "user"
            }
        },
        {"$unwind": "$user"},
        {
            "$project": {
                "_id": 0,
                "title": 1,
                "user_name": "$user.full_name",
                "country": "$user.country",
                "avg_score": 1
            }
        }
    ]
    
    top_performers = await db.submissions.aggregate(pipeline).to_list(10)
    
    return {"top_performers": top_performers}


# ========================= BASIC ROUTES =========================

@api_router.get("/")
async def root():
    return {"message": "Gulf Youth Challenge API", "version": "1.0.0"}


@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}


# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
