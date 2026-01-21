import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
import uuid
from datetime import datetime, timezone

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def create_admin():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["test_database"]
    
    # Check if admin exists
    existing = await db.users.find_one({"email": "admin@gulfyouth.qa"})
    if existing:
        # Update to admin role
        await db.users.update_one(
            {"email": "admin@gulfyouth.qa"},
            {"$set": {"role": "admin", "is_active": True}}
        )
        print("✅ Updated existing user to admin role")
    else:
        # Create new admin user
        admin_user = {
            "id": str(uuid.uuid4()),
            "email": "admin@gulfyouth.qa",
            "full_name": "Admin User",
            "password_hash": pwd_context.hash("Admin123!"),
            "role": "admin",
            "is_verified": True,
            "is_active": True,
            "date_of_birth": "1990-01-01",
            "gender": "male",
            "id_number": "ADMIN001",
            "country": "Qatar",
            "nationality": "Qatar",
            "phone": "+97444444444",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_user)
        print("✅ Created new admin user")
    
    print("\n📧 Email: admin@gulfyouth.qa")
    print("🔑 Password: Admin123!")
    print("\n✨ You can now login and access /analytics")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(create_admin())
