from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str
    timezone: str
    google_access_token: Optional[str] = None
    google_refresh_token: Optional[str] = None
    token_expiry: Optional[datetime] = None

class Meeting(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    print("inside the meeting module")
    user_email: str
    title: str
    start_time: datetime
    end_time: datetime
    meet_url: str
    calendar_event_url: str
    calendar_event_id: str

