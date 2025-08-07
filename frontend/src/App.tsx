import React, { useState, useEffect } from 'react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import axios from 'axios';

const clientId = "YOUR_GOOGLE_CLIENT_ID";
const backendURL = "http://localhost:8000"; // Replace with Cloud Run URL if deployed

function App() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [meetings, setMeetings] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState(30);
  const [meetingURL, setMeetingURL] = useState('');

  const fetchMeetings = async (email: string) => {
    const res = await axios.get(`${backendURL}/meetings?email=${email}`);
    setMeetings(res.data);
  };

  const handleLogin = async (credentialResponse: any) => {
    const jwt = credentialResponse.credential;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const res = await axios.post(`${backendURL}/auth/google`, {
      token: jwt,
      timezone: tz,
    });

    setEmail(res.data.email);
    setToken(jwt);
    fetchMeetings(res.data.email);
  };

  const scheduleMeeting = async () => {
    const res = await axios.post(`${backendURL}/create_meeting`, {
      email,
      title,
      start_time: startTime.replace("T", " "),
      duration: parseInt(String(duration)),
    });

    setMeetingURL(res.data.meeting_url);
    fetchMeetings(email);
  };

  const cancelMeeting = async (eventId: string) => {
    await axios.delete(`${backendURL}/meeting/${eventId}?email=${email}`);
    fetchMeetings(email);
  };

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div style={{ padding: 20 }}>
        <h1>Google Meet Scheduler</h1>

        {!email ? (
          <GoogleLogin
            onSuccess={handleLogin}
            onError={() => console.log("Login Failed")}
          />
        ) : (
          <>
            <p>Welcome, {email}</p>

            <input type="text" placeholder="Meeting title" value={title}
              onChange={e => setTitle(e.target.value)} /><br />

            <input type="datetime-local" value={startTime}
              onChange={e => setStartTime(e.target.value)} /><br />

            <input type="number" value={duration} onChange={e => setDuration(Number(e.target.value))}
              placeholder="Duration in minutes" /><br />

            <button onClick={scheduleMeeting}>Create Meeting</button>

            {meetingURL && (
              <p>✅ Meeting Link: <a href={meetingURL} target="_blank">{meetingURL}</a></p>
            )}

            <h3>Scheduled Meetings</h3>
            <ul>
              {meetings.map((m) => (
                <li key={m.calendar_event_id}>
                  <strong>{m.title}</strong> - {new Date(m.start_time).toLocaleString()}<br />
                  <a href={m.meet_url} target="_blank">Join</a>
                  <button onClick={() => cancelMeeting(m.calendar_event_id)}>Cancel</button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </GoogleOAuthProvider>
  );
}

export default App;
