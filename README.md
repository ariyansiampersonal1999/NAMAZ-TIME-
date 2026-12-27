# NAMAZ TIME

Premium black-and-gold prayer-time website and installable Android PWA.

**Owner / Developer:** ARIYAN SIAM

## Features
- Responsive website and installable PWA
- Prayer times by Bangladesh city
- Daily prayer schedule and next-prayer countdown
- Monthly prayer calendar
- Offline app-shell caching
- Flask + Gunicorn deployment for Render

## Run locally
```bash
python -m venv venv
# Linux / Termux
source venv/bin/activate
# Windows
# venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:5000.

## Render
- Runtime: Python 3
- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn app:app --workers 2 --threads 4 --timeout 60`

## Prayer calculation accuracy
The app requests AlAdhan calculation method 1 (University of Islamic Sciences, Karachi) and Hanafi Asr. This is a commonly used convention in Bangladesh, but it is **not guaranteed to match the Bangladesh Islamic Foundation's official local timetable exactly**. Please compare with your local mosque / official published timetable.

The API requires internet access. The service worker caches the app shell only; live prayer data is not cached.
