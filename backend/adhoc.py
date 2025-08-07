from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from google.oauth2 import id_token
from google.auth.transport import requests
from sqlmodel import select
from database import get_session
from models import User

router = APIRouter()

class GoogleAuthRequest(BaseModel):
    token: str
    timezone: str

@router.post("/auth/google")
def google_auth(request: GoogleAuthRequest):
    try:
        info = id_token.verify_oauth2_token(request.token, requests.Request())
        if "email" not in info:
            raise HTTPException(status_code=400, detail="Invalid token payload")
        session = get_session()
        user = session.exec(select(User).where(User.email == info["email"])).first()
        if not user:
            user = User(email=info["email"], timezone=request.timezone)
            session.add(user)
            session.commit()
        return {"email": info["email"], "timezone": request.timezone}
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid token")
