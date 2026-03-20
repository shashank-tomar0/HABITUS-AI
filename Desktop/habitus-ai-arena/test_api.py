import requests
import json

base_url = "http://localhost:8000/api/v1/rooms/test-room"
print("Creating session with /recommend...")
try:
    res1 = requests.post(f"{base_url}/recommend", json={"mode": "chat"})
    print(res1.status_code, res1.text)
    
    if res1.status_code == 200:
        data = res1.json()["data"]
        session_id = data["session_id"]
        
        print("\nRequesting /render...")
        res2 = requests.post(f"{base_url}/render", json={"session_id": session_id, "layout_index": 0})
        print(res2.status_code, res2.text)
except Exception as e:
    print("Request failed:", e)
