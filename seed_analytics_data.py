import asyncio
import sys
import os
sys.path.append('/app/backend')

from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import random
import uuid

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed_data():
    # Connect to MongoDB
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["test_database"]
    
    print("Seeding sample data for analytics...")
    
    # Countries and nationalities
    countries = ["Bahrain", "Kuwait", "Oman", "Qatar", "Saudi Arabia", "UAE"]
    genders = ["male", "female"]
    roles = ["participant", "judge", "scouting"]
    statuses = ["draft", "submitted", "screening", "accepted", "rejected"]
    
    # Create sample users (30 users)
    users = []
    for i in range(30):
        user = {
            "id": str(uuid.uuid4()),
            "email": f"user{i}@example.com",
            "full_name": f"User {i}",
            "password_hash": pwd_context.hash("password123"),
            "role": random.choice(roles) if i > 5 else "participant",
            "is_verified": True,
            "is_active": random.choice([True, True, True, False]),  # 75% active
            "date_of_birth": "1995-01-01",
            "gender": random.choice(genders),
            "id_number": f"ID{i:05d}",
            "country": random.choice(countries),
            "nationality": random.choice(countries),
            "phone": f"+974{random.randint(10000000, 99999999)}",
            "created_at": (datetime.now(timezone.utc) - timedelta(days=random.randint(1, 90))).isoformat()
        }
        users.append(user)
    
    await db.users.insert_many(users)
    print(f"✓ Created {len(users)} users")
    
    # Create a competition
    competition = {
        "id": str(uuid.uuid4()),
        "year": 2025,
        "name_ar": "تحدي البيانات 2025",
        "name_en": "Data Challenge 2025",
        "description_ar": "مسابقة تحليل البيانات للشباب الخليجي",
        "description_en": "Data analysis competition for GCC youth",
        "is_active": True,
        "registration_start": (datetime.now(timezone.utc) - timedelta(days=60)).isoformat(),
        "registration_end": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
        "submission_end": (datetime.now(timezone.utc) + timedelta(days=60)).isoformat(),
        "judging_end": (datetime.now(timezone.utc) + timedelta(days=90)).isoformat(),
        "tracks": [
            {"id": "track1", "name_ar": "تحليل البيانات", "name_en": "Data Analysis"},
            {"id": "track2", "name_ar": "الذكاء الاصطناعي", "name_en": "Artificial Intelligence"}
        ],
        "prizes": [
            {"position": 1, "amount": 10000, "currency": "QAR"},
            {"position": 2, "amount": 5000, "currency": "QAR"}
        ],
        "created_at": (datetime.now(timezone.utc) - timedelta(days=60)).isoformat()
    }
    
    await db.competitions.insert_one(competition)
    print("✓ Created competition")
    
    # Create submissions (50 submissions)
    participant_users = [u for u in users if u["role"] == "participant"]
    submissions = []
    
    for i in range(50):
        user = random.choice(participant_users)
        created_date = datetime.now(timezone.utc) - timedelta(days=random.randint(1, 30))
        
        submission = {
            "id": str(uuid.uuid4()),
            "competition_id": competition["id"],
            "user_id": user["id"],
            "track_id": random.choice(competition["tracks"])["id"],
            "title": f"Project {i+1}: Data Analysis Solution",
            "description": f"Innovative data analysis project focusing on solving real-world problems using advanced techniques.",
            "objectives": "To demonstrate data analysis skills and create impactful solutions",
            "tools": "Python, Pandas, TensorFlow, Scikit-learn",
            "beneficiaries": "Government agencies, businesses, and research institutions",
            "status": random.choice(statuses),
            "files": [],
            "submitted_at": created_date.isoformat() if random.random() > 0.2 else None,
            "created_at": created_date.isoformat()
        }
        submissions.append(submission)
    
    await db.submissions.insert_many(submissions)
    print(f"✓ Created {len(submissions)} submissions")
    
    # Create evaluations for accepted submissions
    accepted_submissions = [s for s in submissions if s["status"] in ["accepted", "screening"]]
    judge_users = [u for u in users if u["role"] == "judge"]
    
    if judge_users and accepted_submissions:
        evaluations = []
        for submission in accepted_submissions[:20]:  # Evaluate first 20
            for judge in random.sample(judge_users, min(2, len(judge_users))):  # 2 judges per submission
                evaluation = {
                    "id": str(uuid.uuid4()),
                    "submission_id": submission["id"],
                    "judge_id": judge["id"],
                    "scores": {
                        "innovation": random.uniform(6, 10),
                        "technical_quality": random.uniform(6, 10),
                        "impact": random.uniform(5, 10),
                        "presentation": random.uniform(6, 9),
                        "feasibility": random.uniform(6, 9)
                    },
                    "comments": "Good project with strong technical implementation and clear impact.",
                    "created_at": datetime.now(timezone.utc).isoformat()
                }
                evaluations.append(evaluation)
        
        await db.evaluations.insert_many(evaluations)
        print(f"✓ Created {len(evaluations)} evaluations")
    
    # Create notifications
    notifications = []
    for user in users[:10]:  # Create notifications for first 10 users
        notification = {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "title_ar": "تحديث على طلبك",
            "title_en": "Update on your application",
            "message_ar": "تم تحديث حالة طلبك بنجاح",
            "message_en": "Your application status has been updated successfully",
            "is_read": random.choice([True, False]),
            "created_at": (datetime.now(timezone.utc) - timedelta(hours=random.randint(1, 48))).isoformat()
        }
        notifications.append(notification)
    
    await db.notifications.insert_many(notifications)
    print(f"✓ Created {len(notifications)} notifications")
    
    print("\n✅ Sample data seeding complete!")
    print(f"   - Users: {len(users)}")
    print(f"   - Submissions: {len(submissions)}")
    print(f"   - Evaluations: {len(evaluations) if judge_users and accepted_submissions else 0}")
    print(f"   - Notifications: {len(notifications)}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_data())
