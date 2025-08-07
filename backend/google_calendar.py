import datetime
from zoneinfo import ZoneInfo
from googleapiclient.discovery import build
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request

SCOPES = ["https://www.googleapis.com/auth/calendar.events"]

def create_google_meet(creds, summary, start_time, duration_minutes, timezone):
    service = build("calendar", "v3", credentials=creds)
    start_dt = datetime.datetime.strptime(start_time, "%Y-%m-%d %H:%M").replace(tzinfo=ZoneInfo(timezone))
    end_dt = start_dt + datetime.timedelta(minutes=duration_minutes)
    event = {
        "summary": summary,
        "start": {"dateTime": start_dt.isoformat(), "timeZone": timezone},
        "end": {"dateTime": end_dt.isoformat(), "timeZone": timezone},
        "conferenceData": {
            "createRequest": {
                "requestId": f"meet-{start_dt.timestamp()}",
                "conferenceSolutionKey": {"type": "hangoutsMeet"},
            }
        }
    }
    event = service.events().insert(calendarId="primary", body=event, conferenceDataVersion=1).execute()
    return event.get("hangoutLink"), event.get("htmlLink"), event.get("id"), start_dt, end_dt
