import os
from datetime import date
from flask import Flask, render_template, jsonify, request
import requests

app = Flask(__name__)
app.config["JSON_AS_ASCII"] = False

API_BASE = "https://api.aladhan.com/v1"
# AlAdhan method 1 = University of Islamic Sciences, Karachi.
# This is a commonly used convention in Bangladesh, but it is not a
# guarantee of an exact match to the Bangladesh Islamic Foundation's
# locally published timetable.
CALCULATION_METHOD = 1
ASR_SCHOOL = 1  # Hanafi

@app.get("/")
def home():
    return render_template("index.html")

def api_get(path, params):
    try:
        response = requests.get(f"{API_BASE}/{path}", params=params, timeout=15)
        response.raise_for_status()
        payload = response.json()
        if payload.get("code") != 200:
            return None, payload.get("status", "Prayer API returned an error")
        return payload.get("data"), None
    except requests.RequestException as exc:
        return None, str(exc)
    except ValueError:
        return None, "Invalid response from prayer-time service"

@app.get("/api/timings")
def timings():
    city = request.args.get("city", "Dhaka").strip() or "Dhaka"
    country = request.args.get("country", "Bangladesh").strip() or "Bangladesh"
    selected_date = request.args.get("date", date.today().strftime("%d-%m-%Y"))
    data, error = api_get(
        f"timingsByCity/{selected_date}",
        {"city": city, "country": country, "method": CALCULATION_METHOD, "school": ASR_SCHOOL}
    )
    if error:
        return jsonify({"ok": False, "error": error}), 502
    return jsonify({"ok": True, "data": data, "city": city, "country": country,
                    "method": CALCULATION_METHOD, "school": ASR_SCHOOL})

@app.get("/api/calendar")
def calendar():
    city = request.args.get("city", "Dhaka").strip() or "Dhaka"
    country = request.args.get("country", "Bangladesh").strip() or "Bangladesh"
    month = request.args.get("month", str(date.today().month))
    year = request.args.get("year", str(date.today().year))
    data, error = api_get(
        f"calendarByCity/{year}/{month}",
        {"city": city, "country": country, "method": CALCULATION_METHOD, "school": ASR_SCHOOL}
    )
    if error:
        return jsonify({"ok": False, "error": error}), 502
    return jsonify({"ok": True, "data": data, "city": city, "country": country})

@app.get("/health")
def health():
    return jsonify({"status": "ok", "app": "NAMAZ TIME"})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port, debug=False)
