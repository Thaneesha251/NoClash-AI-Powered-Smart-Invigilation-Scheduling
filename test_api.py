import requests
import json

BASE_URL = "http://localhost:5000"

print("=" * 70)
print("API INTEGRATION TEST")
print("=" * 70)

# Test 1: Authentication
print("\n[TEST 1] Login - Admin")
try:
    response = requests.post(
        f"{BASE_URL}/api/auth/login",
        json={"email": "admin@noclash.edu", "password": "AdminPass123!"}
    )
    print(f"Status Code: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        print("✅ PASS: Authentication successful")
        admin_token = data.get('token')
        admin_user = data.get('user')
        print(f"   User: {admin_user.get('email')}, Role: {admin_user.get('role')}")
    else:
        print(f"❌ FAIL: {data.get('message')}")
        exit(1)
except Exception as e:
    print(f"❌ ERROR: {e}")
    exit(1)

# Test 2: Get Faculty (requires auth)
print("\n[TEST 2] Get Faculty List")
try:
    headers = {"Authorization": f"Bearer {admin_token}"}
    response = requests.get(
        f"{BASE_URL}/api/faculty",
        headers=headers,
        params={"page": 1, "limit": 5}
    )
    print(f"Status Code: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        print(f"✅ PASS: Got {data.get('total')} faculty profiles")
        print(f"   Showing page 1 of {data.get('pages')} pages")
        if data.get('data'):
            print(f"   First faculty: {data['data'][0].get('name')}")
    else:
        print(f"❌ FAIL: {data.get('message')}")
except Exception as e:
    print(f"❌ ERROR: {e}")

# Test 3: Create Faculty
print("\n[TEST 3] Create Faculty")
try:
    headers = {"Authorization": f"Bearer {admin_token}"}
    new_faculty = {
        "facultyId": "TESTFAC999",
        "name": "Test Faculty",
        "email": "testfaculty@noclash.edu",
        "phone": "9999999999",
        "department": "Computer Science",
        "designation": "Assistant Professor",
        "experience": 5,
        "subjectsHandling": ["Data Structures", "Algorithms"]
    }
    response = requests.post(
        f"{BASE_URL}/api/faculty",
        headers=headers,
        json=new_faculty
    )
    print(f"Status Code: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        created_id = data.get('data', {}).get('_id')
        print(f"✅ PASS: Faculty created with ID: {created_id}")
        test_faculty_id = created_id
    else:
        print(f"❌ FAIL: {data.get('message')}")
except Exception as e:
    print(f"❌ ERROR: {e}")

# Test 4: Get Exams
print("\n[TEST 4] Get Exam List")
try:
    headers = {"Authorization": f"Bearer {admin_token}"}
    response = requests.get(
        f"{BASE_URL}/api/exam",
        headers=headers,
        params={"page": 1, "limit": 5}
    )
    print(f"Status Code: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        print(f"✅ PASS: Got {data.get('total')} exams")
        if data.get('data'):
            print(f"   First exam: {data['data'][0].get('subject')}")
    else:
        print(f"❌ FAIL: {data.get('message')}")
except Exception as e:
    print(f"❌ ERROR: {e}")

# Test 5: Get Rooms
print("\n[TEST 5] Get Room List")
try:
    headers = {"Authorization": f"Bearer {admin_token}"}
    response = requests.get(
        f"{BASE_URL}/api/room",
        headers=headers
    )
    print(f"Status Code: {response.status_code}")
    data = response.json()
    
    if data.get('success'):
        print(f"✅ PASS: Got {len(data.get('data', []))} rooms")
        if data.get('data'):
            print(f"   First room: {data['data'][0].get('roomNumber')}")
    else:
        print(f"❌ FAIL: {data.get('message')}")
except Exception as e:
    print(f"❌ ERROR: {e}")

print("\n" + "=" * 70)
print("API TESTS COMPLETE")
print("=" * 70)
