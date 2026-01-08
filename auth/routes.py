from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from db.db_setup import get_db
from .utils import hash_password, verify_password
import sqlite3
from typing import Optional

router = APIRouter()

class UserProfileUpdate(BaseModel):
    email: EmailStr
    current_password: str
    new_username: Optional[str] = None
    new_avatar: Optional[str] = None
    new_password: Optional[str] = None
    confirm_new_password: Optional[str] = None

class UserRegister(BaseModel):
    username: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

@router.post("/register")
def register(user: UserRegister, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()

    cursor.execute("SELECT * FROM users WHERE email = ? OR username = ?", (user.email, user.username))
    if cursor.fetchone():
        raise HTTPException(status_code=400, detail="User already exists")

    hashed = hash_password(user.password)
    cursor.execute("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)", (user.username, user.email, hashed))
    db.commit()
    return {"message": "User registered successfully"}


@router.post("/login")
def login(user: UserLogin, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()

    cursor.execute("SELECT * FROM users WHERE email = ?", (user.email,))
    db_user = cursor.fetchone()

    if not db_user:
        raise HTTPException(status_code=400, detail="Invalid email or password")

    user_id, username, email, password_hash, profile_image = db_user

    if not verify_password(user.password, password_hash):
        raise HTTPException(status_code=400, detail="Invalid email or password")

    user_data = {
        "id": user_id,
        "username": username,
        "email": email,
        "profile_image": profile_image
    }

    return {"message": "Login successful", "user": user_data}


@router.put("/profile")
def update_profile(update_data: UserProfileUpdate, db: sqlite3.Connection = Depends(get_db)):
    cursor = db.cursor()

    cursor.execute("SELECT * FROM users WHERE email = ?", (update_data.email,))
    db_user = cursor.fetchone()

    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    user_id, current_username, email, password_hash, current_avatar = db_user

    if not verify_password(update_data.current_password, password_hash):
        raise HTTPException(status_code=401, detail="Invalid current password")

    username_to_set = current_username
    avatar_to_set = current_avatar

    fields_to_update = []
    values = []

    if update_data.new_username is not None and update_data.new_username != current_username:
        fields_to_update.append("username = ?")
        values.append(update_data.new_username)
        username_to_set = update_data.new_username

    if update_data.new_avatar is not None:
        if update_data.new_avatar == "":
            fields_to_update.append("profile_image = NULL")
            avatar_to_set = None
        else:
            fields_to_update.append("profile_image = ?")
            values.append(update_data.new_avatar)
            avatar_to_set = update_data.new_avatar

    if update_data.new_password:
        if update_data.new_password != update_data.confirm_new_password:
            raise HTTPException(status_code=400, detail="New passwords do not match")

        new_hashed_password = hash_password(update_data.new_password)
        fields_to_update.append("password_hash = ?")
        values.append(new_hashed_password)
    if not fields_to_update:
        return {"message": "No changes detected", "user": {
            "id": user_id, "username": current_username, "email": email, "profile_image": current_avatar
        }}

    values.append(user_id)

    query = f"UPDATE users SET {', '.join(fields_to_update)} WHERE id = ?"

    cursor.execute(query, tuple(values))
    db.commit()

    updated_user_data = {
        "id": user_id,
        "username": username_to_set,
        "email": email,
        "profile_image": avatar_to_set
    }

    return {"message": "Profile updated successfully", "user": updated_user_data}