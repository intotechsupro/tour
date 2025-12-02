from fastapi import FastAPI, APIRouter, HTTPException, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
import qrcode
import io
import base64
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# In-memory token storage (in production, use Redis or DB)
active_tokens = {}

# Models
class LoginRequest(BaseModel):
    userid: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    token: Optional[str] = None
    message: Optional[str] = None
    user: Optional[dict] = None

class Application(BaseModel):
    id: str
    name: str
    mobile_no: str
    aadhaar_no: str
    retailername: str
    status: str = "processing"
    otp_value: Optional[str] = None
    qr_file: Optional[str] = None
    qr_text: Optional[str] = None
    qr_created_at: Optional[datetime] = None
    reason: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class SaveQRRequest(BaseModel):
    id: str
    qr_text_manual: str

class UpdateStatusRequest(BaseModel):
    id: str
    name: Optional[str] = None
    mobile_no: Optional[str] = None
    aadhaar_no: Optional[str] = None
    otp_value: Optional[str] = None
    status: Optional[str] = None
    reason: Optional[str] = None

# Helper function to generate QR code as base64
def generate_qr_base64(data: str) -> str:
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Convert to base64
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    img_bytes = buffer.getvalue()
    img_base64 = base64.b64encode(img_bytes).decode('utf-8')
    return f"data:image/png;base64,{img_base64}"

# Helper function to verify token
async def verify_token(token: Optional[str] = Header(None)):
    if not token:
        raise HTTPException(status_code=401, detail="Token required")
    if token not in active_tokens:
        raise HTTPException(status_code=401, detail="Invalid token")
    return active_tokens[token]

# Login endpoint
@api_router.post("/login.php", response_model=LoginResponse)
async def login(request: LoginRequest):
    # For demo, accept any user with matching userid/password or demo credentials
    if request.userid == "dataentry" and request.password == "password123":
        token = str(uuid.uuid4())
        user_data = {
            "userid": request.userid,
            "role": "DATAENTRY"
        }
        active_tokens[token] = user_data
        return LoginResponse(
            success=True,
            token=token,
            message="Login successful",
            user=user_data
        )
    else:
        return LoginResponse(
            success=False,
            message="Invalid credentials"
        )

# List processing applications
@api_router.get("/list_processing.php")
async def list_processing(token: str):
    try:
        user = await verify_token(token)
        
        # Get all applications
        apps = await db.applications.find().to_list(1000)
        
        # Clean old QR codes
        current_time = datetime.utcnow()
        for app in apps:
            if app.get('qr_created_at'):
                qr_age = (current_time - app['qr_created_at']).total_seconds()
                if qr_age > 50:
                    # Clear QR data
                    await db.applications.update_one(
                        {'_id': app['_id']},
                        {'$set': {
                            'qr_file': None,
                            'qr_text': None,
                            'qr_created_at': None
                        }}
                    )
                    app['qr_file'] = None
                    app['qr_text'] = None
                    app['qr_created_at'] = None
        
        # Format response
        result = []
        for app in apps:
            result.append({
                'id': str(app['_id']),
                'name': app.get('name', ''),
                'mobile_no': app.get('mobile_no', ''),
                'aadhaar_no': app.get('aadhaar_no', ''),
                'retailername': app.get('retailername', ''),
                'status': app.get('status', 'processing'),
                'otp_value': app.get('otp_value'),
                'qr_file': app.get('qr_file'),
                'qr_created_at': app.get('qr_created_at').isoformat() if app.get('qr_created_at') else None,
                'reason': app.get('reason'),
                'created_at': app.get('created_at').isoformat() if app.get('created_at') else None,
                'updated_at': app.get('updated_at').isoformat() if app.get('updated_at') else None
            })
        
        return {'success': True, 'data': result}
    except Exception as e:
        logging.error(f"Error in list_processing: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Save QR from app
@api_router.post("/save_qr_from_app.php")
async def save_qr_from_app(request: SaveQRRequest, token: str):
    try:
        user = await verify_token(token)
        
        # Convert string ID to ObjectId
        try:
            obj_id = ObjectId(request.id)
        except:
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        # Generate QR code from text
        qr_base64 = generate_qr_base64(request.qr_text_manual)
        
        # Update application
        result = await db.applications.update_one(
            {'_id': obj_id},
            {'$set': {
                'qr_text': request.qr_text_manual,
                'qr_file': qr_base64,
                'qr_created_at': datetime.utcnow(),
                'updated_at': datetime.utcnow()
            }}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return {'success': True, 'message': 'QR saved and auto-generated successfully'}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error in save_qr_from_app: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Update status
@api_router.post("/update_status.php")
async def update_status(request: UpdateStatusRequest, token: str):
    try:
        user = await verify_token(token)
        
        # Convert string ID to ObjectId
        try:
            obj_id = ObjectId(request.id)
        except:
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        # Build update dict
        update_data = {'updated_at': datetime.utcnow()}
        if request.name is not None:
            update_data['name'] = request.name
        if request.mobile_no is not None:
            update_data['mobile_no'] = request.mobile_no
        if request.aadhaar_no is not None:
            update_data['aadhaar_no'] = request.aadhaar_no
        if request.otp_value is not None:
            update_data['otp_value'] = request.otp_value
        if request.status is not None:
            update_data['status'] = request.status
        if request.reason is not None:
            update_data['reason'] = request.reason
        
        # Update application
        result = await db.applications.update_one(
            {'_id': obj_id},
            {'$set': update_data}
        )
        
        if result.modified_count == 0 and result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return {'success': True, 'message': 'Status updated successfully'}
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error in update_status: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Clean QR
@api_router.get("/clean_qr.php")
async def clean_qr(id: str, token: str):
    try:
        user = await verify_token(token)
        
        # Convert string ID to ObjectId
        try:
            obj_id = ObjectId(id)
        except:
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        # Update application
        result = await db.applications.update_one(
            {'_id': obj_id},
            {'$set': {
                'qr_file': None,
                'qr_text': None,
                'qr_created_at': None,
                'updated_at': datetime.utcnow()
            }}
        )
        
        return {'success': True, 'message': 'QR cleaned successfully'}
    except Exception as e:
        logging.error(f"Error in clean_qr: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Seed data endpoint (for testing)
@api_router.post("/seed_data")
async def seed_data():
    # Clear existing data
    await db.applications.delete_many({})
    
    # Create sample applications
    sample_apps = [
        {
            'name': 'Rajesh Kumar',
            'mobile_no': '9876543210',
            'aadhaar_no': '1234 5678 9012',
            'retailername': 'RET001',
            'status': 'processing',
            'otp_value': '123456',
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        },
        {
            'name': 'Priya Sharma',
            'mobile_no': '9876543211',
            'aadhaar_no': '2345 6789 0123',
            'retailername': 'RET002',
            'status': 'processing',
            'otp_value': '234567',
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        },
        {
            'name': 'Amit Patel',
            'mobile_no': '9876543212',
            'aadhaar_no': '3456 7890 1234',
            'retailername': 'RET003',
            'status': 'success',
            'otp_value': '345678',
            'created_at': datetime.utcnow() - timedelta(days=1),
            'updated_at': datetime.utcnow()
        },
        {
            'name': 'Sneha Reddy',
            'mobile_no': '9876543213',
            'aadhaar_no': '4567 8901 2345',
            'retailername': 'RET004',
            'status': 'processing',
            'otp_value': '456789',
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        },
        {
            'name': 'Vikram Singh',
            'mobile_no': '9876543214',
            'aadhaar_no': '5678 9012 3456',
            'retailername': 'RET005',
            'status': 'rejected',
            'otp_value': '567890',
            'reason': 'Invalid document',
            'created_at': datetime.utcnow() - timedelta(days=2),
            'updated_at': datetime.utcnow()
        }
    ]
    
    await db.applications.insert_many(sample_apps)
    
    return {'success': True, 'message': 'Sample data seeded successfully'}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()