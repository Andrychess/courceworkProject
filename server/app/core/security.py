# app/core/security.py
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app import crud, schemas
from app.database import get_db

# Настройки
SECRET_KEY = "your-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def authenticate_user(db: Session, email: str, password: str):
    """Аутентификация пользователя - возвращаем объект User или None"""
    # Получаем пользователя через crud
    user_dict = crud.get_user_by_email(db, email=email)
    
    if not user_dict:
        return None
    
    # Проверяем пароль
    if not verify_password(password, user_dict["password_hash"]):
        return None
    
    # Возвращаем схему пользователя
    return schemas.User(
        id=user_dict["id"],
        name=user_dict["name"],
        email=user_dict["email"],
        role=user_dict["role"],
        group=user_dict["group"],
        is_active=user_dict["is_active"],
        created_at=user_dict["created_at"],
        last_login=user_dict["last_login"]
    )

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        
        # Получаем пользователя через crud
        user_dict = crud.get_user_by_email(db, email=email)
        if user_dict is None:
            raise credentials_exception
        
        # Конвертируем в схему
        user = schemas.User(
            id=user_dict["id"],
            name=user_dict["name"],
            email=user_dict["email"],
            role=user_dict["role"],
            group=user_dict["group"],
            is_active=user_dict["is_active"],
            created_at=user_dict["created_at"],
            last_login=user_dict["last_login"]
        )
        
    except JWTError:
        raise credentials_exception
    
    return user



async def get_current_active_user(current_user: schemas.User = Depends(get_current_user)):
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

async def get_current_admin(current_user: schemas.User = Depends(get_current_active_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Требуются права администратора")
    return current_user

async def get_current_teacher(current_user: schemas.User = Depends(get_current_active_user)):
    if current_user.role != "teacher":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return current_user