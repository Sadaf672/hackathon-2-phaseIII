import requests
import json

# Test registration
registration_data = {
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
}

try:
    response = requests.post(
        "http://127.0.0.1:8000/api/auth/sign-up",
        headers={"Content-Type": "application/json"},
        data=json.dumps(registration_data)
    )
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")