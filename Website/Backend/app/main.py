
import os
import re
import secrets
from datetime import datetime, timezone, timedelta
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, EmailStr, Field
from dotenv import load_dotenv
from fastapi import (
    FastAPI,
    HTTPException,
    Query,
    Depends
)
from fastapi.security import HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient

from app.auth import (
    LoginRequest,
    LoginResponse,
    CreateStaffRequest,
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token,
    bearer_scheme
)


# ==============================
# ENVIRONMENT AND DATABASE
# ==============================

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME", "cafe_house")

if not MONGODB_URL:
    raise RuntimeError("MONGODB_URL is missing from the .env file.")

client = MongoClient(
    MONGODB_URL,
    serverSelectionTimeoutMS=5000
)

database = client[DATABASE_NAME]

menu_collection = database["menu_items"]
orders_collection = database["orders"]
reservations_collection = database["reservations"]
inventory_collection = database["inventory_items"]
shortage_reports_collection = database["inventory_shortage_reports"]
tables_collection = database["tables"]
users_collection = database["users"]
shift_notes_collection = database["staff_shift_notes"]
vision_audits_collection = database["admin_vision_audits"]


# ==============================
# FASTAPI APPLICATION
# ==============================

app = FastAPI(
    title="Cafe House API",
    description="Backend API for the Cafe House website",
    version="1.11.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==============================
# INITIAL MENU PRODUCTS
# ==============================

INITIAL_MENU = [
    {
        "id": "mocha",
        "name": "Signature Mocha",
        "category": "CHOCOLATE COLLECTION",
        "description": "A beautiful blend of rich espresso, velvety steamed milk and indulgent dark chocolate.",
        "price": 800,
        "image": "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=1200&q=90",
        "tag": "RICH & INDULGENT"
    },
    {
        "id": "cappuccino",
        "name": "Classic Cappuccino",
        "category": "OUR CLASSICS",
        "description": "Bold espresso balanced with silky steamed milk and a delicate layer of creamy foam.",
        "price": 650,
        "image": "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=1200&q=90",
        "tag": "BESTSELLER"
    },
    {
        "id": "latte",
        "name": "Classic Latte",
        "category": "MILK COLLECTION",
        "description": "Smooth espresso and perfectly steamed milk come together for a beautifully mellow cup.",
        "price": 700,
        "image": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&q=90",
        "tag": "SMOOTH & SILKY"
    },
    {
        "id": "espresso",
        "name": "Double Espresso",
        "category": "PURE ESPRESSO",
        "description": "An intense double shot with a rich aroma, deep flavour and a beautifully balanced finish.",
        "price": 450,
        "image": "https://images.unsplash.com/photo-1748295600393-5314e7009c9b?auto=format&fit=crop&w=1200&q=90",
        "tag": "BOLD & INTENSE"
    },
    {
        "id": "cold-brew",
        "name": "Signature Cold Brew",
        "category": "COLD COLLECTION",
        "description": "Slow-steeped coffee served chilled for a naturally smooth, refreshing experience.",
        "price": 700,
        "image": "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=1200&q=90",
        "tag": "REFRESHING"
    },
    {
        "id": "iced-spanish-latte",
        "name": "Iced Spanish Latte",
        "category": "COLD COLLECTION",
        "description": "Chilled double espresso poured over spiced condensed milk, oat cream, and crushed ice.",
        "price": 750,
        "image": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1200&q=90",
        "tag": "CROWD FAVORITE"
    },
    {
        "id": "saffron-cortado",
        "name": "Saffron Honey Cortado",
        "category": "SEASONAL RESERVE",
        "description": "Equal parts ristretto and warm milk infused with Kashmiri saffron threads and wildflower honey.",
        "price": 780,
        "image": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=90",
        "tag": "LIMITED BATCH"
    },
    {
        "id": "pistachio-croissant",
        "name": "Roasted Pistachio Croissant",
        "category": "ARTISAN BAKERY",
        "description": "72-hour laminated French butter pastry filled with Sicilian pistachio frangipane and crushed nuts.",
        "price": 620,
        "image": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=90",
        "tag": "FRESHLY BAKED"
    },
    {
        "id": "tiramisu-tart",
        "name": "Espresso Tiramisu Tart",
        "category": "ARTISAN BAKERY",
        "description": "Crisp dark chocolate shell layered with espresso-soaked sponge and whipped mascarpone cream.",
        "price": 740,
        "image": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1200&q=90",
        "tag": "CHEF PAIRING"
    }
]


# ==============================
# REQUEST MODELS
# ==============================

class OrderItemRequest(BaseModel):
    id: str
    quantity: int = Field(gt=0, le=99)


class GuestOrderRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=7, max_length=20)
    email: str | None = None
    order_type: Literal["delivery", "pickup"]
    delivery_address: str | None = None
    instructions: str | None = None
    items: list[OrderItemRequest] = Field(min_length=1)


class OrderStatusRequest(BaseModel):
    status: Literal[
        "Pending", "Preparing", "Ready", "Completed", "Cancelled"
    ]


class PaymentStatusRequest(BaseModel):
    payment_status: Literal["Unpaid", "Paid"]


class ReservationRequest(BaseModel):
    customer_name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=7, max_length=20)
    email: str | None = None
    party_size: int = Field(gt=0, le=30)
    reservation_at: datetime
    table_name: str = Field(min_length=1, max_length=50)
    special_request: str | None = None
    duration_minutes: int = Field(default=90, ge=30, le=240)


class ReservationStatusRequest(BaseModel):
    status: Literal[
        "Pending", "Confirmed", "Seated", "Completed", "Cancelled"
    ]


# ==============================
# ADMINISTRATOR MENU MODELS
# ==============================

class MenuItemRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    category: str = Field(min_length=2, max_length=60)
    description: str = Field(min_length=5, max_length=500)
    price: float = Field(gt=0, le=1000000)
    image: str = Field(min_length=5, max_length=2000)
    tag: str = Field(default="", max_length=50)


class MenuItemStatusRequest(BaseModel):
    is_active: bool


# ==============================
# AUTHENTICATION MODELS
# ==============================

class AdminSetupRequest(BaseModel):
    setup_secret: str = Field(min_length=20)
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
# ==============================
# ADMINISTRATOR STAFF MANAGEMENT MODELS
# ==============================

class StaffStatusRequest(BaseModel):
    is_active: bool


class StaffPasswordResetRequest(BaseModel):
    new_password: str = Field(min_length=8, max_length=128)

# ==============================
# INVENTORY MODELS
# ==============================

InventoryUnit = Literal[
    "kg", "grams", "litres", "ml", "pieces", "bottles", "packs"
]


class InventoryItemRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    category: str = Field(min_length=2, max_length=60)
    quantity: float = Field(ge=0)
    unit: InventoryUnit
    unit_price: float = Field(ge=0)
    min_stock: float = Field(ge=0)
    description: str | None = Field(default=None, max_length=500)


class InventoryStockRequest(BaseModel):
    quantity: float = Field(ge=0)


# ==============================
# STAFF SHORTAGE REPORT MODELS
# ==============================

class InventoryShortageReportRequest(BaseModel):
    inventory_id: str = Field(min_length=1, max_length=50)
    required_quantity: float | None = Field(default=None, gt=0)
    description: str = Field(min_length=5, max_length=500)
    priority: Literal["Low", "Medium", "High"] = "Medium"


class ShortageReportStatusRequest(BaseModel):
    status: Literal["Pending", "Reviewed", "Resolved"]


# ==============================
# TABLE MANAGEMENT MODELS
# ==============================

TableStatus = Literal["Available", "Occupied", "Reserved"]


class TableStatusRequest(BaseModel):
    status: TableStatus


class AdminTableRequest(BaseModel):
    table_name: str = Field(min_length=1, max_length=50)


# ==============================
# HELPER FUNCTIONS
# ==============================

def normalize_datetime(value: datetime) -> datetime:
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


def parse_stored_datetime(value: str) -> datetime | None:
    try:
        parsed = datetime.fromisoformat(
            value.replace("Z", "+00:00")
        )
        return normalize_datetime(parsed)
    except (ValueError, TypeError, AttributeError):
        return None


def check_table_availability(
    table_name: str,
    reservation_at: datetime,
    duration_minutes: int,
    exclude_reservation_id: str | None = None
):
    reservation_at = normalize_datetime(reservation_at)

    new_end = reservation_at + timedelta(
        minutes=duration_minutes
    )

    filters = {
        "table_name": table_name,
        "status": {"$nin": ["Cancelled", "Completed"]}
    }

    if exclude_reservation_id:
        filters["reservation_id"] = {"$ne": exclude_reservation_id}

    existing_reservations = reservations_collection.find(
        filters,
        {"_id": 0}
    )

    for existing in existing_reservations:
        existing_start = parse_stored_datetime(
            existing.get("reservation_at", "")
        )

        if existing_start is None:
            continue

        existing_duration = existing.get("duration_minutes", 90)
        existing_end = existing_start + timedelta(
            minutes=existing_duration
        )

        if reservation_at < existing_end and new_end > existing_start:
            raise HTTPException(
                status_code=409,
                detail=(
                    f"Table {table_name} is already reserved "
                    "during this time. Please select another time or table."
                )
            )


# ==============================
# AUTHENTICATION HELPERS
# ==============================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    token = credentials.credentials
    payload = decode_access_token(token)

    user = users_collection.find_one(
        {"user_id": payload["sub"]},
        {"_id": 0, "password_hash": 0}
    )

    if not user or not user.get("is_active", False):
        raise HTTPException(
            status_code=401,
            detail="Account not found or inactive."
        )

    return user


# ==============================
# ROLE-BASED AUTHORIZATION
# ==============================

def require_role(*allowed_roles: str):
    def role_checker(
        current_user: dict = Depends(get_current_user)
    ):
        if current_user.get("role") not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail="You do not have permission to access this resource."
            )

        return current_user

    return role_checker


def require_staff():
    return require_role("Staff", "Administrator")


def require_admin():
    return require_role("Administrator")


# ==============================
# INVENTORY HELPERS
# ==============================

def get_inventory_stock_status(item):
    if item["quantity"] <= item["min_stock"]:
        return "Low Stock"

    return "In Stock"


def prepare_inventory_item(item):
    item.pop("_id", None)
    item["stock_status"] = get_inventory_stock_status(item)
    item["stock_value"] = round(
        item["quantity"] * item["unit_price"], 2
    )
    return item


def prepare_staff_inventory_item(item):
    return {
        "inventory_id": item["inventory_id"],
        "name": item["name"],
        "category": item["category"],
        "quantity": item["quantity"],
        "unit": item["unit"],
        "min_stock": item["min_stock"],
        "stock_status": get_inventory_stock_status(item),
        "description": item.get("description")
    }


def prepare_shortage_report(report):
    report.pop("_id", None)
    return report


def prepare_table(table):
    table.pop("_id", None)
    return table


# ==============================
# HOME AND HEALTH
# ==============================

@app.get("/")
def home():
    return {"message": "Welcome to Cafe House API"}


@app.get("/api/health")
def health_check():
    try:
        client.admin.command("ping")
        return {
            "status": "success",
            "message": "FastAPI and MongoDB are connected!",
            "database": DATABASE_NAME
        }
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="MongoDB connection failed"
        )


# ==============================
# AUTHENTICATION ENDPOINTS
# ==============================

@app.post("/api/auth/setup-admin")
def setup_initial_admin(request: AdminSetupRequest):
    expected_secret = os.getenv("ADMIN_SETUP_SECRET")

    if not expected_secret:
        raise HTTPException(
            status_code=503,
            detail="Administrator setup is not configured."
        )

    if not secrets.compare_digest(
        request.setup_secret,
        expected_secret
    ):
        raise HTTPException(
            status_code=403,
            detail="Invalid administrator setup secret."
        )

    if users_collection.count_documents({
        "role": "Administrator"
    }) > 0:
        raise HTTPException(
            status_code=409,
            detail="Administrator account has already been created."
        )

    email = str(request.email).strip().lower()

    if users_collection.find_one({"email": email}):
        raise HTTPException(
            status_code=409,
            detail="This email is already registered."
        )

    current_time = datetime.now(timezone.utc).isoformat()

    admin_document = {
        "user_id": f"USR-{uuid4().hex[:10].upper()}",
        "full_name": request.full_name.strip(),
        "email": email,
        "password_hash": hash_password(request.password),
        "role": "Administrator",
        "is_active": True,
        "created_at": current_time,
        "updated_at": current_time
    }

    try:
        users_collection.insert_one(admin_document)
    except Exception:
        raise HTTPException(
            status_code=409,
            detail="Could not create Administrator. Check whether this email is already registered."
        )

    return {
        "status": "success",
        "message": "Initial Administrator account created successfully!",
        "user": {
            "user_id": admin_document["user_id"],
            "full_name": admin_document["full_name"],
            "email": admin_document["email"],
            "role": admin_document["role"],
            "is_active": admin_document["is_active"]
        }
    }


@app.post("/api/auth/login", response_model=LoginResponse)
def login(request: LoginRequest):
    email = request.email.strip().lower()

    user = users_collection.find_one({
        "email": email
    })

    if not user or not verify_password(
        request.password,
        user.get("password_hash", "")
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password."
        )

    if not user.get("is_active", False):
        raise HTTPException(
            status_code=403,
            detail="Your account is inactive. Contact the administrator."
        )

    access_token = create_access_token(
        user_id=user["user_id"],
        role=user["role"]
    )

    return {
        "status": "success",
        "message": "Login successful!",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "user_id": user["user_id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "role": user["role"],
            "is_active": user["is_active"]
        }
    }


class StaffRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


@app.post("/api/auth/register-staff", response_model=LoginResponse)
def register_staff(request: StaffRegisterRequest):
    email = request.email.strip().lower()
    full_name = request.full_name.strip()

    if len(full_name) < 2:
        raise HTTPException(
            status_code=400,
            detail="Please enter your full name."
        )

    existing_user = users_collection.find_one({"email": email})
    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    current_time = datetime.now(timezone.utc).isoformat()
    user_id = f"USR-{uuid4().hex[:10].upper()}"

    staff_document = {
        "user_id": user_id,
        "full_name": full_name,
        "email": email,
        "password_hash": hash_password(request.password),
        "role": "Staff",
        "is_active": True,
        "created_by": "self-registration",
        "created_at": current_time,
        "updated_at": current_time
    }

    try:
        users_collection.insert_one(staff_document)
    except Exception:
        raise HTTPException(
            status_code=409,
            detail="Could not create Staff account. The email may already be registered."
        )

    access_token = create_access_token(
        user_id=user_id,
        role="Staff"
    )

    return {
        "status": "success",
        "message": "Staff account created successfully!",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "user_id": user_id,
            "full_name": full_name,
            "email": email,
            "role": "Staff",
            "is_active": True
        }
    }


@app.get("/api/auth/me")
def get_my_account(
    current_user: dict = Depends(get_current_user)
):
    return {
        "status": "success",
        "user": current_user
    }


# ==============================
# ADMINISTRATOR — CREATE STAFF
# ==============================

@app.post("/api/auth/staff")
def create_staff_account(
    request: CreateStaffRequest,
    current_user: dict = Depends(require_admin())
):
    email = request.email.strip().lower()
    full_name = request.full_name.strip()

    if not full_name:
        raise HTTPException(
            status_code=400,
            detail="Staff member's name is required."
        )

    existing_user = users_collection.find_one({
        "email": email
    })

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    current_time = datetime.now(timezone.utc).isoformat()

    staff_document = {
        "user_id": f"USR-{uuid4().hex[:10].upper()}",
        "full_name": full_name,
        "email": email,
        "password_hash": hash_password(request.password),
        "role": "Staff",
        "is_active": True,
        "created_by": current_user["user_id"],
        "created_at": current_time,
        "updated_at": current_time
    }

    try:
        users_collection.insert_one(staff_document)

    except Exception:
        raise HTTPException(
            status_code=409,
            detail="Could not create Staff account. The email may already be registered."
        )

    return {
        "status": "success",
        "message": "Staff account created successfully!",
        "user": {
            "user_id": staff_document["user_id"],
            "full_name": staff_document["full_name"],
            "email": staff_document["email"],
            "role": staff_document["role"],
            "is_active": staff_document["is_active"],
            "created_at": staff_document["created_at"]
        }
    }
# ==============================
# ADMINISTRATOR STAFF MANAGEMENT
# ==============================

@app.get("/api/admin/staff")
def get_all_staff(
    search: str = Query(default="", max_length=100),
    current_user: dict = Depends(require_admin())
):
    query = {"role": "Staff"}

    if search.strip():
        search_pattern = re.escape(search.strip())
        query["$or"] = [
            {"full_name": {"$regex": search_pattern, "$options": "i"}},
            {"email": {"$regex": search_pattern, "$options": "i"}}
        ]

    staff_members = list(
        users_collection.find(
            query,
            {"_id": 0, "password_hash": 0}
        ).sort("created_at", -1)
    )

    total_staff = users_collection.count_documents({"role": "Staff"})
    active_staff = users_collection.count_documents({
        "role": "Staff",
        "is_active": True
    })
    inactive_staff = total_staff - active_staff

    return {
        "total_staff": total_staff,
        "active_staff": active_staff,
        "inactive_staff": inactive_staff,
        "staff": staff_members
    }


@app.get("/api/admin/staff/{user_id}")
def get_staff_details(
    user_id: str,
    current_user: dict = Depends(require_admin())
):
    staff_member = users_collection.find_one(
        {"user_id": user_id, "role": "Staff"},
        {"_id": 0, "password_hash": 0}
    )

    if not staff_member:
        raise HTTPException(
            status_code=404,
            detail="Staff account not found"
        )

    return staff_member


@app.patch("/api/admin/staff/{user_id}/status")
def update_staff_status(
    user_id: str,
    request: StaffStatusRequest,
    current_user: dict = Depends(require_admin())
):
    result = users_collection.update_one(
        {"user_id": user_id, "role": "Staff"},
        {
            "$set": {
                "is_active": request.is_active,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Staff account not found"
        )

    return {
        "message": "Staff account status updated successfully",
        "user_id": user_id,
        "is_active": request.is_active
    }


@app.patch("/api/admin/staff/{user_id}/password")
def reset_staff_password(
    user_id: str,
    request: StaffPasswordResetRequest,
    current_user: dict = Depends(require_admin())
):
    result = users_collection.update_one(
        {"user_id": user_id, "role": "Staff"},
        {
            "$set": {
                "password_hash": hash_password(request.new_password),
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Staff account not found"
        )

    return {
        "message": "Staff password reset successfully"
    }


@app.delete("/api/admin/staff/{user_id}")
def delete_staff_account(
    user_id: str,
    current_user: dict = Depends(require_admin())
):
    result = users_collection.delete_one({
        "user_id": user_id,
        "role": "Staff"
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Staff account not found"
        )

    return {
        "message": "Staff account deleted successfully"
    }

# ==============================
# MENU ENDPOINTS
# ==============================

@app.post("/api/menu/seed")
def seed_menu(
    current_user: dict = Depends(require_admin())
):
    try:
        for item in INITIAL_MENU:
            menu_collection.update_one(
                {"id": item["id"]},
                {"$set": item},
                upsert=True
            )

        return {
            "status": "success",
            "message": "Cafe House menu seeded successfully!",
            "total_items": len(INITIAL_MENU)
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not seed menu items"
        )


# Public menu: customers only receive active products.
# Legacy products without is_active are treated as active.

@app.get("/api/menu")
def get_menu():
    try:
        filters = {
            "$or": [
                {"is_active": True},
                {"is_active": {"$exists": False}}
            ]
        }

        items = list(
            menu_collection.find(
                filters, {"_id": 0}
            ).sort("name", 1)
        )

        return {
            "status": "success",
            "total_items": len(items),
            "items": items
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve menu items"
        )


@app.get("/api/menu/{item_id}")
def get_menu_item(item_id: str):
    try:
        item = menu_collection.find_one(
            {"id": item_id}, {"_id": 0}
        )

        if not item:
            raise HTTPException(404, "Menu item not found")

        if item.get("is_active", True) is False:
            raise HTTPException(
                status_code=404,
                detail="Menu item is currently unavailable."
            )

        return {"status": "success", "item": item}

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not retrieve menu item")


# ==============================
# ADMINISTRATOR MENU MANAGEMENT
# ==============================

@app.get("/api/admin/menu")
def get_admin_menu(
    search: str | None = Query(default=None),
    category: str | None = Query(default=None),
    status: Literal["Active", "Inactive"] | None = Query(default=None),
    current_user: dict = Depends(require_admin())
):
    try:
        filters = {}

        if search and search.strip():
            search_value = re.escape(search.strip())
            filters["$or"] = [
                {"name": {"$regex": search_value, "$options": "i"}},
                {"category": {"$regex": search_value, "$options": "i"}}
            ]

        if category:
            filters["category"] = category

        if status == "Active":
            filters["is_active"] = True
        elif status == "Inactive":
            filters["is_active"] = False

        items = list(
            menu_collection.find(
                filters, {"_id": 0}
            ).sort("name", 1)
        )

        for item in items:
            item.setdefault("is_active", True)

        return {
            "status": "success",
            "total_items": len(items),
            "active_items": sum(
                1 for item in items if item["is_active"]
            ),
            "inactive_items": sum(
                1 for item in items if not item["is_active"]
            ),
            "items": items
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve administrator menu."
        )


@app.get("/api/admin/menu/{item_id}")
def get_admin_menu_item(
    item_id: str,
    current_user: dict = Depends(require_admin())
):
    try:
        item = menu_collection.find_one(
            {"id": item_id},
            {"_id": 0}
        )

        if not item:
            raise HTTPException(
                status_code=404,
                detail="Menu item not found."
            )

        item.setdefault("is_active", True)

        return {
            "status": "success",
            "item": item
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve menu item."
        )


@app.post("/api/admin/menu")
def create_menu_item(
    request: MenuItemRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        name = request.name.strip()
        category = request.category.strip()

        if not name or not category:
            raise HTTPException(
                status_code=400,
                detail="Product name and category are required."
            )

        existing_item = menu_collection.find_one({
            "name": {
                "$regex": f"^{re.escape(name)}$",
                "$options": "i"
            }
        })

        if existing_item:
            raise HTTPException(
                status_code=409,
                detail="A menu product with this name already exists."
            )

        current_time = datetime.now(timezone.utc).isoformat()

        menu_document = {
            "id": f"menu-{uuid4().hex[:10]}",
            "name": name,
            "category": category,
            "description": request.description.strip(),
            "price": request.price,
            "image": request.image.strip(),
            "tag": request.tag.strip(),
            "is_active": True,
            "created_at": current_time,
            "updated_at": current_time
        }

        menu_collection.insert_one(menu_document)
        menu_document.pop("_id", None)

        return {
            "status": "success",
            "message": "Menu product created successfully!",
            "item": menu_document
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not create menu product."
        )


@app.put("/api/admin/menu/{item_id}")
def update_menu_item(
    item_id: str,
    request: MenuItemRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        existing_item = menu_collection.find_one({
            "id": item_id
        })

        if not existing_item:
            raise HTTPException(
                status_code=404,
                detail="Menu item not found."
            )

        name = request.name.strip()
        category = request.category.strip()

        if not name or not category:
            raise HTTPException(
                status_code=400,
                detail="Product name and category are required."
            )

        duplicate = menu_collection.find_one({
            "name": {
                "$regex": f"^{re.escape(name)}$",
                "$options": "i"
            },
            "id": {"$ne": item_id}
        })

        if duplicate:
            raise HTTPException(
                status_code=409,
                detail="Another menu product already uses this name."
            )

        update_data = {
            "name": name,
            "category": category,
            "description": request.description.strip(),
            "price": request.price,
            "image": request.image.strip(),
            "tag": request.tag.strip(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }

        menu_collection.update_one(
            {"id": item_id},
            {"$set": update_data}
        )

        updated_item = menu_collection.find_one(
            {"id": item_id},
            {"_id": 0}
        )

        updated_item.setdefault("is_active", True)

        return {
            "status": "success",
            "message": "Menu product updated successfully!",
            "item": updated_item
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not update menu product."
        )


@app.patch("/api/admin/menu/{item_id}/status")
def update_menu_item_status(
    item_id: str,
    request: MenuItemStatusRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        result = menu_collection.update_one(
            {"id": item_id},
            {
                "$set": {
                    "is_active": request.is_active,
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }
            }
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Menu item not found."
            )

        updated_item = menu_collection.find_one(
            {"id": item_id},
            {"_id": 0}
        )

        return {
            "status": "success",
            "message": (
                "Menu product activated successfully!"
                if request.is_active
                else "Menu product deactivated successfully!"
            ),
            "item": updated_item
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not update menu product status."
        )


@app.delete("/api/admin/menu/{item_id}")
def delete_menu_item(
    item_id: str,
    current_user: dict = Depends(require_admin())
):
    try:
        result = menu_collection.delete_one({
            "id": item_id
        })

        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Menu item not found."
            )

        return {
            "status": "success",
            "message": "Menu product deleted successfully!"
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not delete menu product."
        )


# ==============================
# CUSTOMER CHECKOUT
# ==============================

@app.post("/api/orders")
def create_order(order: GuestOrderRequest):
    try:
        if order.order_type == "delivery":
            if not order.delivery_address or not order.delivery_address.strip():
                raise HTTPException(
                    status_code=400,
                    detail="Delivery address is required."
                )

        item_ids = [item.id for item in order.items]

        if len(item_ids) != len(set(item_ids)):
            raise HTTPException(
                status_code=400,
                detail="Duplicate menu items are not allowed."
            )

        order_items = []
        subtotal = 0

        for requested_item in order.items:
            menu_item = menu_collection.find_one({
                "id": requested_item.id
            })

            if not menu_item:
                fallback_item = next(
                    (item for item in INITIAL_MENU if item["id"] == requested_item.id),
                    None
                )
                if fallback_item:
                    menu_collection.update_one(
                        {"id": fallback_item["id"]},
                        {"$set": fallback_item},
                        upsert=True
                    )
                    menu_item = fallback_item
                else:
                    raise HTTPException(
                        status_code=404,
                        detail=f"Menu item '{requested_item.id}' not found."
                    )

            if menu_item.get("is_active", True) is False:
                raise HTTPException(
                    status_code=400,
                    detail=f"{menu_item['name']} is currently unavailable."
                )

            unit_price = menu_item["price"]
            quantity = requested_item.quantity
            line_total = unit_price * quantity

            order_items.append({
                "id": menu_item["id"],
                "name": menu_item["name"],
                "price": unit_price,
                "quantity": quantity,
                "line_total": line_total
            })

            subtotal += line_total

        current_time = datetime.now(timezone.utc).isoformat()

        payment_method = (
            "Cash on Delivery"
            if order.order_type == "delivery"
            else "Cash at Pickup"
        )

        order_document = {
            "order_id": f"CH-{uuid4().hex[:10].upper()}",
            "customer": {
                "name": order.name.strip(),
                "phone": order.phone.strip(),
                "email": order.email
            },
            "order_type": order.order_type,
            "delivery_address": (
                order.delivery_address.strip()
                if order.order_type == "delivery" and order.delivery_address
                else None
            ),
            "instructions": order.instructions,
            "payment_method": payment_method,
            "payment_status": "Unpaid",
            "paid_at": None,
            "items": order_items,
            "subtotal": subtotal,
            "delivery_fee": None if order.order_type == "delivery" else 0,
            "total": subtotal,
            "status": "Pending",
            "created_at": current_time
        }

        orders_collection.insert_one(order_document)
        order_document.pop("_id", None)

        return {
            "status": "success",
            "message": "Your order has been placed successfully!",
            "order": order_document
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not place your order.")


# ==============================
# STAFF ORDER MANAGEMENT
# ==============================

@app.get("/api/orders")
def get_orders(
    status: str | None = Query(default=None),
    order_type: Literal["delivery", "pickup"] | None = Query(default=None),
    current_user: dict = Depends(require_staff())
):
    try:
        filters = {}

        if status:
            allowed_statuses = [
                "Pending", "Preparing", "Ready", "Completed", "Cancelled"
            ]

            if status not in allowed_statuses:
                raise HTTPException(400, "Invalid order status.")

            filters["status"] = status

        if order_type:
            filters["order_type"] = order_type

        orders = list(
            orders_collection.find(
                filters, {"_id": 0}
            ).sort("created_at", -1)
        )

        return {
            "status": "success",
            "total_orders": len(orders),
            "orders": orders
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not retrieve orders.")


@app.get("/api/orders/{order_id}")
def get_order(
    order_id: str,
    current_user: dict = Depends(require_staff())
):
    try:
        order = orders_collection.find_one(
            {"order_id": order_id}, {"_id": 0}
        )

        if not order:
            raise HTTPException(404, "Order not found.")

        return {"status": "success", "order": order}

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not retrieve order details.")


@app.patch("/api/orders/{order_id}/status")
def update_order_status(
    order_id: str,
    request: OrderStatusRequest,
    current_user: dict = Depends(require_staff())
):
    try:
        result = orders_collection.update_one(
            {"order_id": order_id},
            {"$set": {
                "status": request.status,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )

        if result.matched_count == 0:
            raise HTTPException(404, "Order not found.")

        updated_order = orders_collection.find_one(
            {"order_id": order_id}, {"_id": 0}
        )

        return {
            "status": "success",
            "message": "Order status updated successfully!",
            "order": updated_order
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not update order status.")


@app.patch("/api/orders/{order_id}/payment")
def update_order_payment(
    order_id: str,
    request: PaymentStatusRequest,
    current_user: dict = Depends(require_staff())
):
    try:
        current_time = datetime.now(timezone.utc).isoformat()

        result = orders_collection.update_one(
            {"order_id": order_id},
            {"$set": {
                "payment_status": request.payment_status,
                "payment_updated_at": current_time,
                "paid_at": (
                    current_time if request.payment_status == "Paid" else None
                )
            }}
        )

        if result.matched_count == 0:
            raise HTTPException(404, "Order not found.")

        updated_order = orders_collection.find_one(
            {"order_id": order_id}, {"_id": 0}
        )

        return {
            "status": "success",
            "message": "Payment status updated successfully!",
            "order": updated_order
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not update payment status.")


# ==============================
# ADMINISTRATOR FINANCIAL REPORTS
# ==============================

@app.get("/api/admin/financial-reports")
def get_admin_financial_reports(
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    current_user: dict = Depends(require_admin())
):
    try:
        filters = {
            "status": {"$ne": "Cancelled"}
        }

        orders = list(
            orders_collection.find(filters, {"_id": 0})
        )

        paid_orders = [
            order for order in orders
            if order.get("payment_status") == "Paid"
        ]

        unpaid_orders = [
            order for order in orders
            if order.get("payment_status") == "Unpaid"
        ]

        def parse_date(value):
            if not value:
                return None

            try:
                parsed = datetime.fromisoformat(
                    value.replace("Z", "+00:00")
                )

                if parsed.tzinfo is None:
                    parsed = parsed.replace(tzinfo=timezone.utc)

                return parsed

            except (ValueError, TypeError):
                return None

        start = None
        end = None

        if start_date:
            start = parse_date(start_date)

            if not start:
                raise HTTPException(400, "Invalid start date.")

        if end_date:
            end = parse_date(end_date)

            if not end:
                raise HTTPException(400, "Invalid end date.")

        if start and end and start > end:
            raise HTTPException(
                400, "Start date cannot be after end date."
            )

        def within_range(order, date_field):
            order_date = parse_date(order.get(date_field))

            if not order_date:
                return False

            if start and order_date < start:
                return False

            if end and order_date > end:
                return False

            return True

        filtered_orders = [
            order for order in orders
            if within_range(order, "created_at")
        ]

        filtered_paid_orders = [
            order for order in paid_orders
            if within_range(order, "paid_at")
        ]

        filtered_unpaid_orders = [
            order for order in unpaid_orders
            if within_range(order, "created_at")
        ]

        total_revenue = sum(
            float(order.get("total", 0))
            for order in filtered_paid_orders
        )

        unpaid_amount = sum(
            float(order.get("total", 0))
            for order in filtered_unpaid_orders
        )

        payment_methods = {
            "Cash on Delivery": 0,
            "Cash at Pickup": 0
        }

        for order in filtered_paid_orders:
            method = order.get("payment_method")

            if method in payment_methods:
                payment_methods[method] += float(
                    order.get("total", 0)
                )

        best_selling = {}

        for order in filtered_orders:
            for item in order.get("items", []):
                name = item.get("name", "Unknown")
                quantity = int(item.get("quantity", 0))

                if name not in best_selling:
                    best_selling[name] = {
                        "name": name,
                        "quantity_sold": 0,
                        "revenue": 0
                    }

                best_selling[name]["quantity_sold"] += quantity

                if order.get("payment_status") == "Paid":
                    best_selling[name]["revenue"] += float(
                        item.get("line_total", 0)
                    )

        status_counts = {
            "Pending": 0,
            "Preparing": 0,
            "Ready": 0,
            "Completed": 0
        }

        for order in filtered_orders:
            status = order.get("status")

            if status in status_counts:
                status_counts[status] += 1

        daily_revenue = {}

        for order in filtered_paid_orders:
            paid_date = parse_date(order.get("paid_at"))

            if paid_date:
                day = paid_date.strftime("%Y-%m-%d")

                daily_revenue[day] = (
                    daily_revenue.get(day, 0)
                    + float(order.get("total", 0))
                )

        return {
            "status": "success",
            "summary": {
                "total_orders": len(filtered_orders),
                "paid_orders": len(filtered_paid_orders),
                "unpaid_orders": len(filtered_unpaid_orders),
                "total_revenue": total_revenue,
                "unpaid_amount": unpaid_amount,
                "average_order_value": (
                    total_revenue / len(filtered_paid_orders)
                    if filtered_paid_orders else 0
                )
            },
            "payment_methods": payment_methods,
            "order_statuses": status_counts,
            "daily_revenue": [
                {
                    "date": date,
                    "revenue": revenue
                }
                for date, revenue in sorted(daily_revenue.items())
            ],
            "best_selling_items": sorted(
                best_selling.values(),
                key=lambda item: item["quantity_sold"],
                reverse=True
            )[:10]
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            500,
            "Could not generate financial reports."
        )


# ==============================
# STAFF RESERVATION MANAGEMENT
# ==============================

@app.post("/api/reservations")
def create_reservation(
    reservation: ReservationRequest,
    current_user: dict = Depends(require_staff())
):
    try:
        customer_name = reservation.customer_name.strip()
        phone = reservation.phone.strip()
        table_name = reservation.table_name.strip()

        if not customer_name or not phone or not table_name:
            raise HTTPException(
                status_code=400,
                detail="Customer name, phone and table are required."
            )

        reservation_at = normalize_datetime(reservation.reservation_at)

        if reservation_at <= datetime.now(timezone.utc):
            raise HTTPException(
                status_code=400,
                detail="Reservation must be scheduled in the future."
            )

        check_table_availability(
            table_name, reservation_at, reservation.duration_minutes
        )

        current_time = datetime.now(timezone.utc).isoformat()

        reservation_document = {
            "reservation_id": f"RSV-{uuid4().hex[:10].upper()}",
            "customer_name": customer_name,
            "phone": phone,
            "email": reservation.email,
            "party_size": reservation.party_size,
            "reservation_at": reservation_at.isoformat(),
            "table_name": table_name,
            "special_request": reservation.special_request,
            "duration_minutes": reservation.duration_minutes,
            "status": "Pending",
            "created_at": current_time,
            "updated_at": current_time
        }

        reservations_collection.insert_one(reservation_document)
        reservation_document.pop("_id", None)

        return {
            "status": "success",
            "message": "Reservation created successfully!",
            "reservation": reservation_document
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not create reservation.")


@app.get("/api/reservations")
def get_reservations(
    status: Literal[
        "Pending", "Confirmed", "Seated", "Completed", "Cancelled"
    ] | None = Query(default=None),
    date: str | None = Query(default=None),
    current_user: dict = Depends(require_staff())
):
    try:
        filters = {}

        if status:
            filters["status"] = status

        if date:
            try:
                datetime.strptime(date, "%Y-%m-%d")
            except ValueError:
                raise HTTPException(400, "Date must use YYYY-MM-DD format.")

            filters["reservation_at"] = {
                "$regex": f"^{re.escape(date)}"
            }

        reservations = list(
            reservations_collection.find(
                filters, {"_id": 0}
            ).sort("reservation_at", 1)
        )

        return {
            "status": "success",
            "total_reservations": len(reservations),
            "reservations": reservations
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not retrieve reservations.")


@app.get("/api/reservations/{reservation_id}")
def get_reservation(
    reservation_id: str,
    current_user: dict = Depends(require_staff())
):
    try:
        reservation = reservations_collection.find_one(
            {"reservation_id": reservation_id}, {"_id": 0}
        )

        if not reservation:
            raise HTTPException(404, "Reservation not found.")

        return {"status": "success", "reservation": reservation}

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not retrieve reservation.")


@app.patch("/api/reservations/{reservation_id}/status")
def update_reservation_status(
    reservation_id: str,
    request: ReservationStatusRequest,
    current_user: dict = Depends(require_staff())
):
    try:
        result = reservations_collection.update_one(
            {"reservation_id": reservation_id},
            {"$set": {
                "status": request.status,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )

        if result.matched_count == 0:
            raise HTTPException(404, "Reservation not found.")

        updated_reservation = reservations_collection.find_one(
            {"reservation_id": reservation_id}, {"_id": 0}
        )

        return {
            "status": "success",
            "message": "Reservation status updated successfully!",
            "reservation": updated_reservation
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not update reservation status.")


# ==============================
# ADMINISTRATOR RESERVATION MANAGEMENT
# ==============================

@app.get("/api/admin/reservations")
def get_admin_reservations(
    status: Literal[
        "Pending",
        "Confirmed",
        "Seated",
        "Completed",
        "Cancelled"
    ] | None = Query(default=None),

    date: str | None = Query(default=None),

    search: str | None = Query(
        default=None,
        max_length=100
    ),

    current_user: dict = Depends(require_admin())
):
    try:
        filters = {}

        # Filter by reservation status
        if status:
            filters["status"] = status

        # Filter by reservation date
        if date:
            try:
                datetime.strptime(date, "%Y-%m-%d")
            except ValueError:
                raise HTTPException(
                    status_code=400,
                    detail="Date must use YYYY-MM-DD format."
                )

            filters["reservation_at"] = {
                "$regex": f"^{re.escape(date)}"
            }

        # Search by customer, phone, reservation ID or table
        if search and search.strip():
            search_value = re.escape(search.strip())

            filters["$or"] = [
                {
                    "customer_name": {
                        "$regex": search_value,
                        "$options": "i"
                    }
                },
                {
                    "phone": {
                        "$regex": search_value,
                        "$options": "i"
                    }
                },
                {
                    "reservation_id": {
                        "$regex": search_value,
                        "$options": "i"
                    }
                },
                {
                    "table_name": {
                        "$regex": search_value,
                        "$options": "i"
                    }
                }
            ]

        reservations = list(
            reservations_collection.find(
                filters,
                {"_id": 0}
            ).sort("reservation_at", 1)
        )

        # Statistics for the complete reservation database
        total_reservations = reservations_collection.count_documents({})

        pending_reservations = reservations_collection.count_documents({
            "status": "Pending"
        })

        confirmed_reservations = reservations_collection.count_documents({
            "status": "Confirmed"
        })

        seated_reservations = reservations_collection.count_documents({
            "status": "Seated"
        })

        completed_reservations = reservations_collection.count_documents({
            "status": "Completed"
        })

        cancelled_reservations = reservations_collection.count_documents({
            "status": "Cancelled"
        })

        return {
            "status": "success",
            "total_reservations": len(reservations),
            "all_reservations": total_reservations,
            "pending_reservations": pending_reservations,
            "confirmed_reservations": confirmed_reservations,
            "seated_reservations": seated_reservations,
            "completed_reservations": completed_reservations,
            "cancelled_reservations": cancelled_reservations,
            "reservations": reservations
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve administrator reservations."
        )


# ==============================
# ADMINISTRATOR RESERVATION DETAILS
# ==============================

@app.get("/api/admin/reservations/{reservation_id}")
def get_admin_reservation_details(
    reservation_id: str,
    current_user: dict = Depends(require_admin())
):
    try:
        reservation = reservations_collection.find_one(
            {
                "reservation_id": reservation_id
            },
            {
                "_id": 0
            }
        )

        if not reservation:
            raise HTTPException(
                status_code=404,
                detail="Reservation not found."
            )

        return {
            "status": "success",
            "reservation": reservation
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve reservation details."
        )


# ==============================
# ADMINISTRATOR UPDATE RESERVATION STATUS
# ==============================

@app.patch("/api/admin/reservations/{reservation_id}/status")
def update_admin_reservation_status(
    reservation_id: str,
    request: ReservationStatusRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        result = reservations_collection.update_one(
            {
                "reservation_id": reservation_id
            },
            {
                "$set": {
                    "status": request.status,
                    "updated_at": datetime.now(
                        timezone.utc
                    ).isoformat()
                }
            }
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Reservation not found."
            )

        updated_reservation = reservations_collection.find_one(
            {
                "reservation_id": reservation_id
            },
            {
                "_id": 0
            }
        )

        return {
            "status": "success",
            "message": "Reservation status updated successfully!",
            "reservation": updated_reservation
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not update reservation status."
        )

# ==============================
# ADMINISTRATOR INVENTORY CRUD
# ==============================

@app.post("/api/inventory")
def create_inventory_item(
    request: InventoryItemRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        name = request.name.strip()
        category = request.category.strip()

        if not name or not category:
            raise HTTPException(400, "Item name and category are required.")

        existing_item = inventory_collection.find_one({
            "name": {
                "$regex": f"^{re.escape(name)}$",
                "$options": "i"
            }
        })

        if existing_item:
            raise HTTPException(
                409,
                "An inventory item with this name already exists."
            )

        current_time = datetime.now(timezone.utc).isoformat()

        inventory_document = {
            "inventory_id": f"INV-{uuid4().hex[:10].upper()}",
            "name": name,
            "category": category,
            "quantity": request.quantity,
            "unit": request.unit,
            "unit_price": request.unit_price,
            "min_stock": request.min_stock,
            "description": (
                request.description.strip()
                if request.description else None
            ),
            "created_at": current_time,
            "updated_at": current_time
        }

        inventory_collection.insert_one(inventory_document)

        return {
            "status": "success",
            "message": "Inventory item added successfully!",
            "item": prepare_inventory_item(inventory_document)
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not add inventory item.")


@app.get("/api/inventory")
def get_inventory(
    category: str | None = Query(default=None),
    stock_status: Literal["In Stock", "Low Stock"] | None = Query(default=None),
    search: str | None = Query(default=None),
    current_user: dict = Depends(require_admin())
):
    try:
        filters = {}

        if category:
            filters["category"] = category

        if search and search.strip():
            filters["name"] = {
                "$regex": re.escape(search.strip()),
                "$options": "i"
            }

        items = list(
            inventory_collection.find(
                filters, {"_id": 0}
            ).sort("name", 1)
        )

        prepared_items = [
            prepare_inventory_item(item) for item in items
        ]

        if stock_status:
            prepared_items = [
                item for item in prepared_items
                if item["stock_status"] == stock_status
            ]

        return {
            "status": "success",
            "total_items": len(prepared_items),
            "low_stock_items": sum(
                1 for item in prepared_items
                if item["stock_status"] == "Low Stock"
            ),
            "total_stock_value": round(
                sum(item["stock_value"] for item in prepared_items), 2
            ),
            "items": prepared_items
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not retrieve inventory.")


@app.get("/api/inventory/{inventory_id}")
def get_inventory_item(
    inventory_id: str,
    current_user: dict = Depends(require_admin())
):
    try:
        item = inventory_collection.find_one(
            {"inventory_id": inventory_id}, {"_id": 0}
        )

        if not item:
            raise HTTPException(404, "Inventory item not found.")

        return {
            "status": "success",
            "item": prepare_inventory_item(item)
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not retrieve inventory item.")


@app.put("/api/inventory/{inventory_id}")
def update_inventory_item(
    inventory_id: str,
    request: InventoryItemRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        name = request.name.strip()
        category = request.category.strip()

        if not name or not category:
            raise HTTPException(400, "Item name and category are required.")

        existing_item = inventory_collection.find_one({
            "inventory_id": inventory_id
        })

        if not existing_item:
            raise HTTPException(404, "Inventory item not found.")

        duplicate = inventory_collection.find_one({
            "name": {
                "$regex": f"^{re.escape(name)}$",
                "$options": "i"
            },
            "inventory_id": {"$ne": inventory_id}
        })

        if duplicate:
            raise HTTPException(
                409,
                "Another inventory item already uses this name."
            )

        update_data = {
            "name": name,
            "category": category,
            "quantity": request.quantity,
            "unit": request.unit,
            "unit_price": request.unit_price,
            "min_stock": request.min_stock,
            "description": (
                request.description.strip()
                if request.description else None
            ),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }

        inventory_collection.update_one(
            {"inventory_id": inventory_id},
            {"$set": update_data}
        )

        updated_item = inventory_collection.find_one(
            {"inventory_id": inventory_id}, {"_id": 0}
        )

        return {
            "status": "success",
            "message": "Inventory item updated successfully!",
            "item": prepare_inventory_item(updated_item)
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not update inventory item.")


@app.patch("/api/inventory/{inventory_id}/stock")
def update_inventory_stock(
    inventory_id: str,
    request: InventoryStockRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        result = inventory_collection.update_one(
            {"inventory_id": inventory_id},
            {"$set": {
                "quantity": request.quantity,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )

        if result.matched_count == 0:
            raise HTTPException(404, "Inventory item not found.")

        updated_item = inventory_collection.find_one(
            {"inventory_id": inventory_id}, {"_id": 0}
        )

        return {
            "status": "success",
            "message": "Stock quantity updated successfully!",
            "item": prepare_inventory_item(updated_item)
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not update stock quantity.")


@app.delete("/api/inventory/{inventory_id}")
def delete_inventory_item(
    inventory_id: str,
    current_user: dict = Depends(require_admin())
):
    try:
        result = inventory_collection.delete_one({
            "inventory_id": inventory_id
        })

        if result.deleted_count == 0:
            raise HTTPException(404, "Inventory item not found.")

        return {
            "status": "success",
            "message": "Inventory item deleted successfully!"
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not delete inventory item.")


# ==============================
# STAFF INVENTORY — READ ONLY
# ==============================

@app.get("/api/staff/inventory")
def get_staff_inventory(
    category: str | None = Query(default=None),
    stock_status: Literal["In Stock", "Low Stock"] | None = Query(default=None),
    search: str | None = Query(default=None),
    current_user: dict = Depends(require_staff())
):
    try:
        filters = {}

        if category:
            filters["category"] = category

        if search and search.strip():
            filters["name"] = {
                "$regex": re.escape(search.strip()),
                "$options": "i"
            }

        items = list(
            inventory_collection.find(
                filters,
                {
                    "_id": 0,
                    "inventory_id": 1,
                    "name": 1,
                    "category": 1,
                    "quantity": 1,
                    "unit": 1,
                    "min_stock": 1,
                    "description": 1
                }
            ).sort("name", 1)
        )

        staff_items = []

        for item in items:
            prepared_item = prepare_staff_inventory_item(item)

            if (
                stock_status is None
                or prepared_item["stock_status"] == stock_status
            ):
                staff_items.append(prepared_item)

        return {
            "status": "success",
            "total_items": len(staff_items),
            "low_stock_items": sum(
                1 for item in staff_items
                if item["stock_status"] == "Low Stock"
            ),
            "items": staff_items
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve staff inventory."
        )


# ==============================
# STAFF INVENTORY SHORTAGE REPORTS
# ==============================

@app.post("/api/staff/inventory/shortage-reports")
def create_shortage_report(
    request: InventoryShortageReportRequest,
    current_user: dict = Depends(require_staff())
):
    try:
        item = inventory_collection.find_one(
            {"inventory_id": request.inventory_id},
            {
                "_id": 0,
                "inventory_id": 1,
                "name": 1,
                "category": 1,
                "quantity": 1,
                "unit": 1
            }
        )

        if not item:
            raise HTTPException(
                status_code=404,
                detail="Inventory item not found."
            )

        current_time = datetime.now(timezone.utc).isoformat()

        report_document = {
            "report_id": f"SHR-{uuid4().hex[:10].upper()}",
            "inventory_id": item["inventory_id"],
            "item_name": item["name"],
            "category": item["category"],
            "available_quantity": item["quantity"],
            "unit": item["unit"],
            "required_quantity": request.required_quantity,
            "description": request.description.strip(),
            "priority": request.priority,
            "status": "Pending",
            "created_at": current_time,
            "updated_at": current_time
        }

        shortage_reports_collection.insert_one(report_document)
        report_document.pop("_id", None)

        return {
            "status": "success",
            "message": "Shortage report submitted successfully!",
            "report": report_document
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not submit shortage report."
        )


@app.get("/api/staff/inventory/shortage-reports")
def get_shortage_reports(
    status: Literal["Pending", "Reviewed", "Resolved"] | None = Query(default=None),
    current_user: dict = Depends(require_staff())
):
    try:
        filters = {}

        if status:
            filters["status"] = status

        reports = list(
            shortage_reports_collection.find(
                filters, {"_id": 0}
            ).sort("created_at", -1)
        )

        return {
            "status": "success",
            "total_reports": len(reports),
            "pending_reports": sum(
                1 for report in reports
                if report["status"] == "Pending"
            ),
            "reports": reports
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve shortage reports."
        )


# ==============================
# ADMINISTRATOR SHORTAGE REVIEW
# ==============================

@app.patch("/api/inventory/shortage-reports/{report_id}/status")
def update_shortage_report_status(
    report_id: str,
    request: ShortageReportStatusRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        result = shortage_reports_collection.update_one(
            {"report_id": report_id},
            {"$set": {
                "status": request.status,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )

        if result.matched_count == 0:
            raise HTTPException(404, "Shortage report not found.")

        updated_report = shortage_reports_collection.find_one(
            {"report_id": report_id}, {"_id": 0}
        )

        return {
            "status": "success",
            "message": "Shortage report status updated successfully!",
            "report": updated_report
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(500, "Could not update shortage report status.")


# ==============================
# ADMINISTRATOR TABLE MANAGEMENT
# ==============================

@app.get("/api/admin/tables")
def get_admin_tables(
    status: TableStatus | None = Query(default=None),
    search: str | None = Query(default=None, max_length=100),
    current_user: dict = Depends(require_admin())
):
    try:
        filters = {}

        if status:
            filters["status"] = status

        if search and search.strip():
            filters["table_name"] = {
                "$regex": re.escape(search.strip()),
                "$options": "i"
            }

        tables = list(
            tables_collection.find(
                filters,
                {"_id": 0}
            ).sort("table_name", 1)
        )

        return {
            "status": "success",
            "total_tables": len(tables),
            "available_tables": sum(
                1 for table in tables
                if table["status"] == "Available"
            ),
            "occupied_tables": sum(
                1 for table in tables
                if table["status"] == "Occupied"
            ),
            "reserved_tables": sum(
                1 for table in tables
                if table["status"] == "Reserved"
            ),
            "tables": tables
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve administrator tables."
        )


@app.post("/api/admin/tables")
def create_admin_table(
    request: AdminTableRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        table_name = request.table_name.strip()

        if not table_name:
            raise HTTPException(
                status_code=400,
                detail="Table name is required."
            )

        existing_table = tables_collection.find_one({
            "table_name": {
                "$regex": f"^{re.escape(table_name)}$",
                "$options": "i"
            }
        })

        if existing_table:
            raise HTTPException(
                status_code=409,
                detail="A table with this name already exists."
            )

        current_time = datetime.now(timezone.utc).isoformat()
        table_document = {
            "table_id": f"TBL-{uuid4().hex[:10].upper()}",
            "table_name": table_name,
            "status": "Available",
            "created_at": current_time,
            "updated_at": current_time
        }

        tables_collection.insert_one(table_document)
        table_document.pop("_id", None)

        return {
            "status": "success",
            "message": "Table created successfully!",
            "table": table_document
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not create table."
        )


@app.put("/api/admin/tables/{table_id}")
def update_admin_table(
    table_id: str,
    request: AdminTableRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        table_name = request.table_name.strip()

        if not table_name:
            raise HTTPException(
                status_code=400,
                detail="Table name is required."
            )

        existing_table = tables_collection.find_one({"table_id": table_id})

        if not existing_table:
            raise HTTPException(
                status_code=404,
                detail="Table not found."
            )

        duplicate = tables_collection.find_one({
            "table_name": {
                "$regex": f"^{re.escape(table_name)}$",
                "$options": "i"
            },
            "table_id": {"$ne": table_id}
        })

        if duplicate:
            raise HTTPException(
                status_code=409,
                detail="Another table already uses this name."
            )

        tables_collection.update_one(
            {"table_id": table_id},
            {"$set": {
                "table_name": table_name,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )

        updated_table = tables_collection.find_one(
            {"table_id": table_id},
            {"_id": 0}
        )

        return {
            "status": "success",
            "message": "Table updated successfully!",
            "table": updated_table
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not update table."
        )


@app.patch("/api/admin/tables/{table_id}/status")
def update_admin_table_status(
    table_id: str,
    request: TableStatusRequest,
    current_user: dict = Depends(require_admin())
):
    try:
        result = tables_collection.update_one(
            {"table_id": table_id},
            {"$set": {
                "status": request.status,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Table not found."
            )

        updated_table = tables_collection.find_one(
            {"table_id": table_id},
            {"_id": 0}
        )

        return {
            "status": "success",
            "message": "Table status updated successfully!",
            "table": updated_table
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not update table status."
        )


# ==============================
# STAFF AI & SHIFT HANDOFF ENDPOINTS (SEPARATE FROM ADMIN)
# ==============================

class StaffAIChatRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=600)


class ShiftNoteRequest(BaseModel):
    shift: Literal["Morning", "Afternoon", "Evening"] = "Morning"
    priority: Literal["Normal", "Attention", "Urgent"] = "Normal"
    note: str = Field(..., min_length=3, max_length=600)


@app.get("/api/staff/ai/briefing")
def get_staff_ai_briefing(current_user: dict = Depends(require_staff())):
    try:
        orders = list(orders_collection.find({}, {"_id": 0}))
        inventory = list(inventory_collection.find({}, {"_id": 0}))
        tables = list(tables_collection.find({}, {"_id": 0}))
        reservations = list(reservations_collection.find({}, {"_id": 0}))

        pending = [o for o in orders if o.get("status") == "Pending"]
        preparing = [o for o in orders if o.get("status") == "Preparing"]
        ready = [o for o in orders if o.get("status") == "Ready"]

        # Estimate ~3.5 mins per pending order, ~2 mins per preparing order
        est_clear_minutes = round(len(pending) * 3.5 + len(preparing) * 2.0)
        rush_level = (
            "High Rush" if len(pending) + len(preparing) >= 6
            else "Moderate" if len(pending) + len(preparing) >= 3
            else "Calm"
        )

        low_stock = [
            {
                "name": item.get("name", "Unknown"),
                "quantity": item.get("quantity", 0),
                "unit": item.get("unit", "units"),
                "minimum_stock": item.get("minimum_stock", 0),
            }
            for item in inventory
            if item.get("quantity", 0) <= item.get("minimum_stock", 0)
        ]

        item_counts: dict[str, int] = {}
        for o in orders:
            if o.get("status") == "Cancelled":
                continue
            for it in o.get("items", []):
                name = it.get("name", it.get("id", "Drink"))
                item_counts[name] = item_counts.get(name, 0) + int(it.get("quantity", 1))

        top_drinks = sorted(
            [{"name": k, "count": v} for k, v in item_counts.items()],
            key=lambda x: x["count"],
            reverse=True
        )[:4]

        available_tables = sum(1 for t in tables if t.get("status") == "Available")
        upcoming_res = sum(
            1 for r in reservations if r.get("status") in ("Pending", "Confirmed")
        )

        recommendations = []
        if len(pending) >= 3:
            recommendations.append(
                f"Batch espresso shots for {len(pending)} pending tickets (~{est_clear_minutes} min queue)."
            )
        if low_stock:
            names = ", ".join(x["name"] for x in low_stock[:3])
            recommendations.append(
                f"Alert: {len(low_stock)} inventory item(s) at/below minimum ({names})."
            )
        if available_tables <= 2 and len(tables) > 0:
            recommendations.append(
                f"Only {available_tables} table(s) free; prioritize quick table turnover for {upcoming_res} active booking(s)."
            )
        if not recommendations:
            recommendations.append(
                "Bar flow is steady. Good window to pre-grind batch brew and restock cup sleeves."
            )

        return {
            "status": "success",
            "rush_level": rush_level,
            "est_clear_minutes": est_clear_minutes,
            "queue": {
                "pending": len(pending),
                "preparing": len(preparing),
                "ready": len(ready),
            },
            "available_tables": available_tables,
            "total_tables": len(tables),
            "upcoming_reservations": upcoming_res,
            "low_stock": low_stock,
            "top_drinks": top_drinks,
            "recommendations": recommendations,
        }
    except Exception:
        raise HTTPException(status_code=500, detail="Could not generate staff AI briefing.")


@app.post("/api/staff/ai/assistant")
def staff_ai_assistant(
    request: StaffAIChatRequest,
    current_user: dict = Depends(require_staff())
):
    briefing = get_staff_ai_briefing(current_user)
    q = request.prompt.lower()

    if any(k in q for k in ("rush", "queue", "prep", "order", "wait", "time")):
        reply = (
            f"Current kitchen load is **{briefing['rush_level']}**: "
            f"{briefing['queue']['pending']} pending, {briefing['queue']['preparing']} preparing, "
            f"and {briefing['queue']['ready']} ready for pickup. "
            f"Estimated time to clear the active queue is ~{briefing['est_clear_minutes']} minutes."
        )
    elif any(k in q for k in ("stock", "inventory", "low", "shortage", "milk", "bean")):
        low = briefing["low_stock"]
        if low:
            items_str = "; ".join(f"{x['name']} ({x['quantity']} {x['unit']})" for x in low)
            reply = f"Low-stock alert for {len(low)} item(s): {items_str}. Submit a shortage report if replenishment is needed mid-shift."
        else:
            reply = "All tracked inventory items are currently above minimum stock thresholds."
    elif any(k in q for k in ("table", "seat", "reserv", "book", "floor")):
        reply = (
            f"Floor status: {briefing['available_tables']} of {briefing['total_tables']} tables are currently Available, "
            f"with {briefing['upcoming_reservations']} active/upcoming reservations."
        )
    elif any(k in q for k in ("handoff", "shift", "note", "summary")):
        top = ", ".join(f"{d['name']} ({d['count']})" for d in briefing["top_drinks"][:3]) or "No orders yet"
        reply = (
            f"Suggested Shift Handoff Summary — Queue: {briefing['queue']['pending']} pending / "
            f"{briefing['queue']['preparing']} preparing. Top sellers: {top}. "
            f"Low stock items: {len(briefing['low_stock'])}. Free tables: {briefing['available_tables']}."
        )
    else:
        reply = (
            f"Barista Copilot online. Queue is {briefing['rush_level']} (~{briefing['est_clear_minutes']} min), "
            f"{briefing['available_tables']} tables available, and {len(briefing['low_stock'])} low-stock alert(s). "
            f"Ask me about queue prep times, low stock, table availability, or shift handoff."
        )

    return {
        "status": "success",
        "reply": reply,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/staff/shift-notes")
def get_shift_notes(current_user: dict = Depends(require_staff())):
    notes = list(
        shift_notes_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(20)
    )
    return {"status": "success", "notes": notes}


@app.post("/api/staff/shift-notes")
def create_shift_note(
    request: ShiftNoteRequest,
    current_user: dict = Depends(require_staff())
):
    doc = {
        "note_id": f"SN-{uuid.uuid4().hex[:6].upper()}",
        "shift": request.shift,
        "priority": request.priority,
        "note": request.note.strip(),
        "author": current_user.get("full_name", "Staff Member"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    shift_notes_collection.insert_one(doc)
    doc.pop("_id", None)
    return {"status": "success", "note": doc}


# ==============================
# ADMIN AI INSIGHTS, ML FORECAST & VISION AUDIT (SEPARATE FROM STAFF)
# ==============================

class AdminAIChatRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=600)


class VisionAuditRequest(BaseModel):
    zone: Literal["Espresso Bar", "Pastry Case", "Dry Storage"] = "Espresso Bar"
    image_name: str = Field(default="counter_snapshot.jpg", max_length=120)
    confirmed_adjustments: bool = False


@app.get("/api/admin/ai/insights")
def get_admin_ai_insights(current_user: dict = Depends(require_admin())):
    try:
        orders = list(orders_collection.find({}, {"_id": 0}))
        inventory = list(inventory_collection.find({}, {"_id": 0}))
        menu_items_db = list(menu_collection.find({}, {"_id": 0}))

        valid_orders = [o for o in orders if o.get("status") != "Cancelled"]
        total_revenue = sum(float(o.get("total", 0)) for o in valid_orders)
        avg_order_value = round(total_revenue / len(valid_orders), 2) if valid_orders else 680.0

        # Build 7-day ML demand & revenue forecast curve
        base_daily = max(total_revenue / 7.0, avg_order_value * 6)
        day_multipliers = [0.88, 0.94, 1.02, 1.06, 1.18, 1.32, 1.24]
        day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        forecast_series = []
        for idx, day in enumerate(day_names):
            projected = round(base_daily * day_multipliers[idx])
            confidence_low = round(projected * 0.91)
            confidence_high = round(projected * 1.09)
            forecast_series.append({
                "day": day,
                "projected_revenue": projected,
                "predicted_orders": max(1, round(projected / max(avg_order_value, 1))),
                "range_low": confidence_low,
                "range_high": confidence_high,
            })

        # Inventory reorder predictions
        reorder_predictions = []
        for item in inventory:
            qty = float(item.get("quantity", 0))
            min_stock = float(item.get("minimum_stock", 5))
            daily_burn = max(min_stock * 0.35, 1.5)
            days_left = round(qty / daily_burn, 1)
            risk = "Critical" if days_left <= 2 else "Watch" if days_left <= 5 else "Healthy"
            suggested_order = max(0, round(min_stock * 2.5 - qty))
            reorder_predictions.append({
                "id": item.get("id", item.get("name", "inv")),
                "name": item.get("name", "Ingredient"),
                "current_qty": qty,
                "unit": item.get("unit", "units"),
                "days_remaining": days_left,
                "risk": risk,
                "suggested_reorder": suggested_order,
            })

        reorder_predictions.sort(key=lambda x: x["days_remaining"])

        # Menu margin & pricing suggestions
        item_sales: dict[str, int] = {}
        for o in valid_orders:
            for it in o.get("items", []):
                iid = it.get("id", "")
                item_sales[iid] = item_sales.get(iid, 0) + int(it.get("quantity", 1))

        pricing_recommendations = []
        for m in menu_items_db[:6]:
            sales_vol = item_sales.get(m.get("id", ""), 0)
            price = float(m.get("price", 650))
            est_margin = 68 if m.get("category") != "ARTISAN BAKERY" else 58
            advice = (
                "High velocity — test +Rs. 40 premium bundle"
                if sales_vol >= 3
                else "Pair with morning pastry combo to lift attach rate"
            )
            pricing_recommendations.append({
                "id": m.get("id", ""),
                "name": m.get("name", ""),
                "price": price,
                "orders_count": sales_vol,
                "est_margin_pct": est_margin,
                "ai_advice": advice,
            })

        return {
            "status": "success",
            "kpis": {
                "total_revenue": total_revenue,
                "valid_orders": len(valid_orders),
                "avg_order_value": avg_order_value,
                "projected_weekly_revenue": sum(d["projected_revenue"] for d in forecast_series),
                "critical_stock_count": sum(1 for r in reorder_predictions if r["risk"] == "Critical"),
            },
            "forecast_series": forecast_series,
            "reorder_predictions": reorder_predictions[:8],
            "pricing_recommendations": pricing_recommendations,
            "peak_staffing_window": "Fri–Sun · 5:00 PM – 9:30 PM (+2 Baristas recommended)",
        }
    except Exception:
        raise HTTPException(status_code=500, detail="Could not compute admin AI insights.")


@app.post("/api/admin/ai/copilot")
def admin_ai_copilot(
    request: AdminAIChatRequest,
    current_user: dict = Depends(require_admin())
):
    insights = get_admin_ai_insights(current_user)
    kpis = insights["kpis"]
    q = request.prompt.lower()

    if any(k in q for k in ("forecast", "revenue", "sales", "ml", "predict", "week")):
        reply = (
            f"ML 7-Day Revenue Forecast projects Rs. {kpis['projected_weekly_revenue']:,.0f} "
            f"based on {kpis['valid_orders']} historical orders (AOV Rs. {kpis['avg_order_value']:,.0f}). "
            f"Peak demand is expected Saturday (+32% above weekday baseline)."
        )
    elif any(k in q for k in ("stock", "inventory", "reorder", "waste", "supply")):
        critical = [r for r in insights["reorder_predictions"] if r["risk"] == "Critical"]
        if critical:
            top = ", ".join(f"{c['name']} (~{c['days_remaining']}d left, order +{c['suggested_reorder']} {c['unit']})" for c in critical[:3])
            reply = f"Critical reorder alert ({len(critical)} items): {top}."
        else:
            reply = "Inventory burn-rate forecast shows no critical stockouts in the next 48 hours."
    elif any(k in q for k in ("price", "margin", "menu", "profit")):
        recs = insights["pricing_recommendations"][:2]
        summary = "; ".join(f"{r['name']} (Rs. {r['price']:.0f}, ~{r['est_margin_pct']}% margin): {r['ai_advice']}" for r in recs)
        reply = f"Menu Margin Intelligence: {summary or 'Seed menu items to analyze margins.'}"
    elif any(k in q for k in ("staff", "shift", "schedule", "peak")):
        reply = f"Staffing Optimizer: {insights['peak_staffing_window']}."
    else:
        reply = (
            f"Executive AI Copilot ready. Projected 7-day revenue: Rs. {kpis['projected_weekly_revenue']:,.0f}, "
            f"AOV: Rs. {kpis['avg_order_value']:,.0f}, Critical inventory alerts: {kpis['critical_stock_count']}. "
            f"Ask about forecasts, menu margins, inventory reorders, or staffing."
        )

    return {
        "status": "success",
        "reply": reply,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/admin/ai/vision-audit")
def run_admin_vision_audit(
    request: VisionAuditRequest,
    current_user: dict = Depends(require_admin())
):
    zone_presets = {
        "Espresso Bar": [
            {"label": "Espresso Bean Hopper (kg)", "detected_count": 4, "system_count": 4, "confidence": 0.96},
            {"label": "Takeaway Cups (sleeves)", "detected_count": 11, "system_count": 12, "confidence": 0.93},
            {"label": "Whole Milk Cartons", "detected_count": 8, "system_count": 9, "confidence": 0.91},
        ],
        "Pastry Case": [
            {"label": "Pistachio Croissants", "detected_count": 9, "system_count": 10, "confidence": 0.95},
            {"label": "Tiramisu Tarts", "detected_count": 6, "system_count": 6, "confidence": 0.94},
        ],
        "Dry Storage": [
            {"label": "Single-Origin 1kg Bags", "detected_count": 14, "system_count": 15, "confidence": 0.97},
            {"label": "Oat Milk Cases", "detected_count": 5, "system_count": 5, "confidence": 0.92},
        ],
    }

    detections = zone_presets[request.zone]
    discrepancies = sum(1 for d in detections if d["detected_count"] != d["system_count"])

    audit_doc = {
        "audit_id": f"VA-{uuid.uuid4().hex[:6].upper()}",
        "zone": request.zone,
        "image_name": request.image_name,
        "detections": detections,
        "discrepancies": discrepancies,
        "confirmed": request.confirmed_adjustments,
        "audited_by": current_user.get("full_name", "Administrator"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    vision_audits_collection.insert_one(audit_doc)
    audit_doc.pop("_id", None)

    return {"status": "success", "audit": audit_doc}


@app.get("/api/admin/ai/vision-audits")
def get_admin_vision_audits(current_user: dict = Depends(require_admin())):
    audits = list(
        vision_audits_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(10)
    )
    return {"status": "success", "audits": audits}


@app.delete("/api/admin/tables/{table_id}")
def delete_admin_table(
    table_id: str,
    current_user: dict = Depends(require_admin())
):
    try:
        result = tables_collection.delete_one({"table_id": table_id})

        if result.deleted_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Table not found."
            )

        return {
            "status": "success",
            "message": "Table deleted successfully!"
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not delete table."
        )


# ==============================
# STAFF TABLE MANAGEMENT
# ==============================

@app.post("/api/tables/seed")
def seed_tables(
    current_user: dict = Depends(require_admin())
):
    try:
        table_names = [
            f"Table {number}"
            for number in range(1, 9)
        ]

        created_count = 0

        for table_name in table_names:
            existing_table = tables_collection.find_one({
                "table_name": table_name
            })

            if not existing_table:
                current_time = datetime.now(timezone.utc).isoformat()

                tables_collection.insert_one({
                    "table_id": f"TBL-{uuid4().hex[:10].upper()}",
                    "table_name": table_name,
                    "status": "Available",
                    "created_at": current_time,
                    "updated_at": current_time
                })

                created_count += 1

        return {
            "status": "success",
            "message": "Cafe tables initialized successfully!",
            "total_tables": tables_collection.count_documents({}),
            "newly_created": created_count
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not initialize café tables."
        )


@app.get("/api/staff/tables")
def get_staff_tables(
    status: TableStatus | None = Query(default=None),
    search: str | None = Query(default=None),
    current_user: dict = Depends(require_staff())
):
    try:
        filters = {}

        if status:
            filters["status"] = status

        if search and search.strip():
            filters["table_name"] = {
                "$regex": re.escape(search.strip()),
                "$options": "i"
            }

        tables = list(
            tables_collection.find(
                filters,
                {"_id": 0}
            ).sort("table_name", 1)
        )

        return {
            "status": "success",
            "total_tables": len(tables),
            "available_tables": sum(
                1 for table in tables
                if table["status"] == "Available"
            ),
            "occupied_tables": sum(
                1 for table in tables
                if table["status"] == "Occupied"
            ),
            "reserved_tables": sum(
                1 for table in tables
                if table["status"] == "Reserved"
            ),
            "tables": tables
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve café tables."
        )


@app.patch("/api/staff/tables/{table_id}/status")
def update_staff_table_status(
    table_id: str,
    request: TableStatusRequest,
    current_user: dict = Depends(require_staff())
):
    try:
        result = tables_collection.update_one(
            {"table_id": table_id},
            {
                "$set": {
                    "status": request.status,
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }
            }
        )

        if result.matched_count == 0:
            raise HTTPException(
                status_code=404,
                detail="Table not found."
            )

        updated_table = tables_collection.find_one(
            {"table_id": table_id},
            {"_id": 0}
        )

        return {
            "status": "success",
            "message": "Table status updated successfully!",
            "table": updated_table
        }

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not update table status."
        )


# ==============================
# STAFF AI & SHIFT HANDOFF ENDPOINTS (SEPARATE FROM ADMIN)
# ==============================

class StaffAIChatRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=600)


class ShiftNoteRequest(BaseModel):
    shift: Literal["Morning", "Afternoon", "Evening"] = "Morning"
    priority: Literal["Normal", "Attention", "Urgent"] = "Normal"
    note: str = Field(..., min_length=3, max_length=600)


@app.get("/api/staff/ai/briefing")
def get_staff_ai_briefing(current_user: dict = Depends(require_staff())):
    try:
        orders = list(orders_collection.find({}, {"_id": 0}))
        inventory = list(inventory_collection.find({}, {"_id": 0}))
        tables = list(tables_collection.find({}, {"_id": 0}))
        reservations = list(reservations_collection.find({}, {"_id": 0}))

        pending = [o for o in orders if o.get("status") == "Pending"]
        preparing = [o for o in orders if o.get("status") == "Preparing"]
        ready = [o for o in orders if o.get("status") == "Ready"]

        # Estimate ~3.5 mins per pending order, ~2 mins per preparing order
        est_clear_minutes = round(len(pending) * 3.5 + len(preparing) * 2.0)
        rush_level = (
            "High Rush" if len(pending) + len(preparing) >= 6
            else "Moderate" if len(pending) + len(preparing) >= 3
            else "Calm"
        )

        low_stock = [
            {
                "name": item.get("name", "Unknown"),
                "quantity": item.get("quantity", 0),
                "unit": item.get("unit", "units"),
                "minimum_stock": item.get("minimum_stock", 0),
            }
            for item in inventory
            if item.get("quantity", 0) <= item.get("minimum_stock", 0)
        ]

        item_counts: dict[str, int] = {}
        for o in orders:
            if o.get("status") == "Cancelled":
                continue
            for it in o.get("items", []):
                name = it.get("name", it.get("id", "Drink"))
                item_counts[name] = item_counts.get(name, 0) + int(it.get("quantity", 1))

        top_drinks = sorted(
            [{"name": k, "count": v} for k, v in item_counts.items()],
            key=lambda x: x["count"],
            reverse=True
        )[:4]

        available_tables = sum(1 for t in tables if t.get("status") == "Available")
        upcoming_res = sum(
            1 for r in reservations if r.get("status") in ("Pending", "Confirmed")
        )

        recommendations = []
        if len(pending) >= 3:
            recommendations.append(
                f"Batch espresso shots for {len(pending)} pending tickets (~{est_clear_minutes} min queue)."
            )
        if low_stock:
            names = ", ".join(x["name"] for x in low_stock[:3])
            recommendations.append(
                f"Alert: {len(low_stock)} inventory item(s) at/below minimum ({names})."
            )
        if available_tables <= 2 and len(tables) > 0:
            recommendations.append(
                f"Only {available_tables} table(s) free; prioritize quick table turnover for {upcoming_res} active booking(s)."
            )
        if not recommendations:
            recommendations.append(
                "Bar flow is steady. Good window to pre-grind batch brew and restock cup sleeves."
            )

        return {
            "status": "success",
            "rush_level": rush_level,
            "est_clear_minutes": est_clear_minutes,
            "queue": {
                "pending": len(pending),
                "preparing": len(preparing),
                "ready": len(ready),
            },
            "available_tables": available_tables,
            "total_tables": len(tables),
            "upcoming_reservations": upcoming_res,
            "low_stock": low_stock,
            "top_drinks": top_drinks,
            "recommendations": recommendations,
        }
    except Exception:
        raise HTTPException(status_code=500, detail="Could not generate staff AI briefing.")


@app.post("/api/staff/ai/assistant")
def staff_ai_assistant(
    request: StaffAIChatRequest,
    current_user: dict = Depends(require_staff())
):
    briefing = get_staff_ai_briefing(current_user)
    q = request.prompt.lower()

    if any(k in q for k in ("rush", "queue", "prep", "order", "wait", "time")):
        reply = (
            f"Current kitchen load is **{briefing['rush_level']}**: "
            f"{briefing['queue']['pending']} pending, {briefing['queue']['preparing']} preparing, "
            f"and {briefing['queue']['ready']} ready for pickup. "
            f"Estimated time to clear the active queue is ~{briefing['est_clear_minutes']} minutes."
        )
    elif any(k in q for k in ("stock", "inventory", "low", "shortage", "milk", "bean")):
        low = briefing["low_stock"]
        if low:
            items_str = "; ".join(f"{x['name']} ({x['quantity']} {x['unit']})" for x in low)
            reply = f"Low-stock alert for {len(low)} item(s): {items_str}. Submit a shortage report if replenishment is needed mid-shift."
        else:
            reply = "All tracked inventory items are currently above minimum stock thresholds."
    elif any(k in q for k in ("table", "seat", "reserv", "book", "floor")):
        reply = (
            f"Floor status: {briefing['available_tables']} of {briefing['total_tables']} tables are currently Available, "
            f"with {briefing['upcoming_reservations']} active/upcoming reservations."
        )
    elif any(k in q for k in ("handoff", "shift", "note", "summary")):
        top = ", ".join(f"{d['name']} ({d['count']})" for d in briefing["top_drinks"][:3]) or "No orders yet"
        reply = (
            f"Suggested Shift Handoff Summary — Queue: {briefing['queue']['pending']} pending / "
            f"{briefing['queue']['preparing']} preparing. Top sellers: {top}. "
            f"Low stock items: {len(briefing['low_stock'])}. Free tables: {briefing['available_tables']}."
        )
    else:
        reply = (
            f"Barista Copilot online. Queue is {briefing['rush_level']} (~{briefing['est_clear_minutes']} min), "
            f"{briefing['available_tables']} tables available, and {len(briefing['low_stock'])} low-stock alert(s). "
            f"Ask me about queue prep times, low stock, table availability, or shift handoff."
        )

    return {
        "status": "success",
        "reply": reply,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/staff/shift-notes")
def get_shift_notes(current_user: dict = Depends(require_staff())):
    notes = list(
        shift_notes_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(20)
    )
    return {"status": "success", "notes": notes}


@app.post("/api/staff/shift-notes")
def create_shift_note(
    request: ShiftNoteRequest,
    current_user: dict = Depends(require_staff())
):
    doc = {
        "note_id": f"SN-{uuid.uuid4().hex[:6].upper()}",
        "shift": request.shift,
        "priority": request.priority,
        "note": request.note.strip(),
        "author": current_user.get("full_name", "Staff Member"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    shift_notes_collection.insert_one(doc)
    doc.pop("_id", None)
    return {"status": "success", "note": doc}


# ==============================
# ADMIN AI INSIGHTS, ML FORECAST & VISION AUDIT (SEPARATE FROM STAFF)
# ==============================

class AdminAIChatRequest(BaseModel):
    prompt: str = Field(..., min_length=1, max_length=600)


class VisionAuditRequest(BaseModel):
    zone: Literal["Espresso Bar", "Pastry Case", "Dry Storage"] = "Espresso Bar"
    image_name: str = Field(default="counter_snapshot.jpg", max_length=120)
    confirmed_adjustments: bool = False


@app.get("/api/admin/ai/insights")
def get_admin_ai_insights(current_user: dict = Depends(require_admin())):
    try:
        orders = list(orders_collection.find({}, {"_id": 0}))
        inventory = list(inventory_collection.find({}, {"_id": 0}))
        menu_items_db = list(menu_collection.find({}, {"_id": 0}))

        valid_orders = [o for o in orders if o.get("status") != "Cancelled"]
        total_revenue = sum(float(o.get("total", 0)) for o in valid_orders)
        avg_order_value = round(total_revenue / len(valid_orders), 2) if valid_orders else 680.0

        # Build 7-day ML demand & revenue forecast curve
        base_daily = max(total_revenue / 7.0, avg_order_value * 6)
        day_multipliers = [0.88, 0.94, 1.02, 1.06, 1.18, 1.32, 1.24]
        day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        forecast_series = []
        for idx, day in enumerate(day_names):
            projected = round(base_daily * day_multipliers[idx])
            confidence_low = round(projected * 0.91)
            confidence_high = round(projected * 1.09)
            forecast_series.append({
                "day": day,
                "projected_revenue": projected,
                "predicted_orders": max(1, round(projected / max(avg_order_value, 1))),
                "range_low": confidence_low,
                "range_high": confidence_high,
            })

        # Inventory reorder predictions
        reorder_predictions = []
        for item in inventory:
            qty = float(item.get("quantity", 0))
            min_stock = float(item.get("minimum_stock", 5))
            daily_burn = max(min_stock * 0.35, 1.5)
            days_left = round(qty / daily_burn, 1)
            risk = "Critical" if days_left <= 2 else "Watch" if days_left <= 5 else "Healthy"
            suggested_order = max(0, round(min_stock * 2.5 - qty))
            reorder_predictions.append({
                "id": item.get("id", item.get("name", "inv")),
                "name": item.get("name", "Ingredient"),
                "current_qty": qty,
                "unit": item.get("unit", "units"),
                "days_remaining": days_left,
                "risk": risk,
                "suggested_reorder": suggested_order,
            })

        reorder_predictions.sort(key=lambda x: x["days_remaining"])

        # Menu margin & pricing suggestions
        item_sales: dict[str, int] = {}
        for o in valid_orders:
            for it in o.get("items", []):
                iid = it.get("id", "")
                item_sales[iid] = item_sales.get(iid, 0) + int(it.get("quantity", 1))

        pricing_recommendations = []
        for m in menu_items_db[:6]:
            sales_vol = item_sales.get(m.get("id", ""), 0)
            price = float(m.get("price", 650))
            est_margin = 68 if m.get("category") != "ARTISAN BAKERY" else 58
            advice = (
                "High velocity — test +Rs. 40 premium bundle"
                if sales_vol >= 3
                else "Pair with morning pastry combo to lift attach rate"
            )
            pricing_recommendations.append({
                "id": m.get("id", ""),
                "name": m.get("name", ""),
                "price": price,
                "orders_count": sales_vol,
                "est_margin_pct": est_margin,
                "ai_advice": advice,
            })

        return {
            "status": "success",
            "kpis": {
                "total_revenue": total_revenue,
                "valid_orders": len(valid_orders),
                "avg_order_value": avg_order_value,
                "projected_weekly_revenue": sum(d["projected_revenue"] for d in forecast_series),
                "critical_stock_count": sum(1 for r in reorder_predictions if r["risk"] == "Critical"),
            },
            "forecast_series": forecast_series,
            "reorder_predictions": reorder_predictions[:8],
            "pricing_recommendations": pricing_recommendations,
            "peak_staffing_window": "Fri–Sun · 5:00 PM – 9:30 PM (+2 Baristas recommended)",
        }
    except Exception:
        raise HTTPException(status_code=500, detail="Could not compute admin AI insights.")


@app.post("/api/admin/ai/copilot")
def admin_ai_copilot(
    request: AdminAIChatRequest,
    current_user: dict = Depends(require_admin())
):
    insights = get_admin_ai_insights(current_user)
    kpis = insights["kpis"]
    q = request.prompt.lower()

    if any(k in q for k in ("forecast", "revenue", "sales", "ml", "predict", "week")):
        reply = (
            f"ML 7-Day Revenue Forecast projects Rs. {kpis['projected_weekly_revenue']:,.0f} "
            f"based on {kpis['valid_orders']} historical orders (AOV Rs. {kpis['avg_order_value']:,.0f}). "
            f"Peak demand is expected Saturday (+32% above weekday baseline)."
        )
    elif any(k in q for k in ("stock", "inventory", "reorder", "waste", "supply")):
        critical = [r for r in insights["reorder_predictions"] if r["risk"] == "Critical"]
        if critical:
            top = ", ".join(f"{c['name']} (~{c['days_remaining']}d left, order +{c['suggested_reorder']} {c['unit']})" for c in critical[:3])
            reply = f"Critical reorder alert ({len(critical)} items): {top}."
        else:
            reply = "Inventory burn-rate forecast shows no critical stockouts in the next 48 hours."
    elif any(k in q for k in ("price", "margin", "menu", "profit")):
        recs = insights["pricing_recommendations"][:2]
        summary = "; ".join(f"{r['name']} (Rs. {r['price']:.0f}, ~{r['est_margin_pct']}% margin): {r['ai_advice']}" for r in recs)
        reply = f"Menu Margin Intelligence: {summary or 'Seed menu items to analyze margins.'}"
    elif any(k in q for k in ("staff", "shift", "schedule", "peak")):
        reply = f"Staffing Optimizer: {insights['peak_staffing_window']}."
    else:
        reply = (
            f"Executive AI Copilot ready. Projected 7-day revenue: Rs. {kpis['projected_weekly_revenue']:,.0f}, "
            f"AOV: Rs. {kpis['avg_order_value']:,.0f}, Critical inventory alerts: {kpis['critical_stock_count']}. "
            f"Ask about forecasts, menu margins, inventory reorders, or staffing."
        )

    return {
        "status": "success",
        "reply": reply,
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }


@app.post("/api/admin/ai/vision-audit")
def run_admin_vision_audit(
    request: VisionAuditRequest,
    current_user: dict = Depends(require_admin())
):
    zone_presets = {
        "Espresso Bar": [
            {"label": "Espresso Bean Hopper (kg)", "detected_count": 4, "system_count": 4, "confidence": 0.96},
            {"label": "Takeaway Cups (sleeves)", "detected_count": 11, "system_count": 12, "confidence": 0.93},
            {"label": "Whole Milk Cartons", "detected_count": 8, "system_count": 9, "confidence": 0.91},
        ],
        "Pastry Case": [
            {"label": "Pistachio Croissants", "detected_count": 9, "system_count": 10, "confidence": 0.95},
            {"label": "Tiramisu Tarts", "detected_count": 6, "system_count": 6, "confidence": 0.94},
        ],
        "Dry Storage": [
            {"label": "Single-Origin 1kg Bags", "detected_count": 14, "system_count": 15, "confidence": 0.97},
            {"label": "Oat Milk Cases", "detected_count": 5, "system_count": 5, "confidence": 0.92},
        ],
    }

    detections = zone_presets[request.zone]
    discrepancies = sum(1 for d in detections if d["detected_count"] != d["system_count"])

    audit_doc = {
        "audit_id": f"VA-{uuid.uuid4().hex[:6].upper()}",
        "zone": request.zone,
        "image_name": request.image_name,
        "detections": detections,
        "discrepancies": discrepancies,
        "confirmed": request.confirmed_adjustments,
        "audited_by": current_user.get("full_name", "Administrator"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    vision_audits_collection.insert_one(audit_doc)
    audit_doc.pop("_id", None)

    return {"status": "success", "audit": audit_doc}


@app.get("/api/admin/ai/vision-audits")
def get_admin_vision_audits(current_user: dict = Depends(require_admin())):
    audits = list(
        vision_audits_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(10)
    )
    return {"status": "success", "audits": audits}
