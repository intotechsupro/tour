#!/usr/bin/env python3
"""
Chandana Enterprise Backend API Testing Suite
Tests all backend APIs for the mobile link processing app
"""

import requests
import json
import time
from datetime import datetime
import sys
import os

# Get backend URL from frontend .env file
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('EXPO_PUBLIC_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except:
        pass
    return "https://dataentry-app-3.preview.emergentagent.com"

BASE_URL = get_backend_url()
API_BASE = f"{BASE_URL}/api"

# Test credentials
TEST_USERID = "dataentry"
TEST_PASSWORD = "password123"

class BackendTester:
    def __init__(self):
        self.token = None
        self.test_app_id = None
        self.results = {
            'login': {'status': 'PENDING', 'details': []},
            'list_applications': {'status': 'PENDING', 'details': []},
            'save_qr': {'status': 'PENDING', 'details': []},
            'update_status': {'status': 'PENDING', 'details': []},
            'clean_qr': {'status': 'PENDING', 'details': []},
        }
        
    def log(self, test_name, message, is_error=False):
        """Log test results"""
        status = "ERROR" if is_error else "INFO"
        print(f"[{status}] {test_name}: {message}")
        self.results[test_name]['details'].append(f"{status}: {message}")
        
    def test_login_api(self):
        """Test POST /api/login.php"""
        print("\n=== Testing Login API ===")
        
        try:
            # Test successful login
            login_data = {
                "userid": TEST_USERID,
                "password": TEST_PASSWORD
            }
            
            response = requests.post(f"{API_BASE}/login.php", json=login_data, timeout=10)
            self.log('login', f"Login request sent to {API_BASE}/login.php")
            self.log('login', f"Response status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                self.log('login', f"Response data: {json.dumps(data, indent=2)}")
                
                if data.get('success') and data.get('token'):
                    self.token = data['token']
                    self.log('login', f"Login successful, token received: {self.token[:20]}...")
                    self.results['login']['status'] = 'PASS'
                else:
                    self.log('login', "Login failed - no token in response", True)
                    self.results['login']['status'] = 'FAIL'
                    return False
            else:
                self.log('login', f"Login failed with status {response.status_code}: {response.text}", True)
                self.results['login']['status'] = 'FAIL'
                return False
                
            # Test invalid credentials
            invalid_data = {
                "userid": "invalid",
                "password": "wrong"
            }
            
            response = requests.post(f"{API_BASE}/login.php", json=invalid_data, timeout=10)
            if response.status_code == 200:
                data = response.json()
                if not data.get('success'):
                    self.log('login', "Invalid credentials correctly rejected")
                else:
                    self.log('login', "WARNING: Invalid credentials were accepted", True)
            
            return True
            
        except Exception as e:
            self.log('login', f"Exception during login test: {str(e)}", True)
            self.results['login']['status'] = 'FAIL'
            return False
    
    def test_list_applications_api(self):
        """Test GET /api/list_processing.php"""
        print("\n=== Testing List Applications API ===")
        
        if not self.token:
            self.log('list_applications', "No token available - skipping test", True)
            self.results['list_applications']['status'] = 'SKIP'
            return False
            
        try:
            # First, seed some data
            seed_response = requests.post(f"{API_BASE}/seed_data", timeout=10)
            self.log('list_applications', f"Seed data response: {seed_response.status_code}")
            
            # Test listing applications
            response = requests.get(f"{API_BASE}/list_processing.php?token={self.token}", timeout=10)
            self.log('list_applications', f"List request sent to {API_BASE}/list_processing.php")
            self.log('list_applications', f"Response status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                self.log('list_applications', f"Response received with {len(data.get('data', []))} applications")
                
                if data.get('success') and 'data' in data:
                    applications = data['data']
                    if len(applications) > 0:
                        # Store first app ID for later tests
                        self.test_app_id = applications[0]['id']
                        self.log('list_applications', f"Found {len(applications)} applications")
                        self.log('list_applications', f"Sample app: {applications[0]['name']} (ID: {self.test_app_id})")
                        self.results['list_applications']['status'] = 'PASS'
                    else:
                        self.log('list_applications', "No applications found in response", True)
                        self.results['list_applications']['status'] = 'FAIL'
                        return False
                else:
                    self.log('list_applications', "Invalid response format", True)
                    self.results['list_applications']['status'] = 'FAIL'
                    return False
            else:
                self.log('list_applications', f"Request failed with status {response.status_code}: {response.text}", True)
                self.results['list_applications']['status'] = 'FAIL'
                return False
                
            return True
            
        except Exception as e:
            self.log('list_applications', f"Exception during list test: {str(e)}", True)
            self.results['list_applications']['status'] = 'FAIL'
            return False
    
    def test_save_qr_api(self):
        """Test POST /api/save_qr_from_app.php"""
        print("\n=== Testing Save QR API ===")
        
        if not self.token or not self.test_app_id:
            self.log('save_qr', "No token or app ID available - skipping test", True)
            self.results['save_qr']['status'] = 'SKIP'
            return False
            
        try:
            # Test saving QR
            qr_data = {
                "id": self.test_app_id,
                "qr_text_manual": "TEST_QR_DATA_12345"
            }
            
            response = requests.post(f"{API_BASE}/save_qr_from_app.php?token={self.token}", 
                                   json=qr_data, timeout=10)
            self.log('save_qr', f"Save QR request sent for app ID: {self.test_app_id}")
            self.log('save_qr', f"Response status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                self.log('save_qr', f"Response: {json.dumps(data, indent=2)}")
                
                if data.get('success'):
                    self.log('save_qr', "QR saved successfully")
                    
                    # Verify QR was saved by checking the application
                    list_response = requests.get(f"{API_BASE}/list_processing.php?token={self.token}", timeout=10)
                    if list_response.status_code == 200:
                        list_data = list_response.json()
                        for app in list_data.get('data', []):
                            if app['id'] == self.test_app_id:
                                if app.get('qr_file') and app.get('qr_file').startswith('data:image/png;base64,'):
                                    self.log('save_qr', "QR code generated as base64 image successfully")
                                    if app.get('qr_created_at'):
                                        self.log('save_qr', f"QR timestamp set: {app['qr_created_at']}")
                                        self.results['save_qr']['status'] = 'PASS'
                                    else:
                                        self.log('save_qr', "QR timestamp not set", True)
                                        self.results['save_qr']['status'] = 'FAIL'
                                else:
                                    self.log('save_qr', "QR file not generated properly", True)
                                    self.results['save_qr']['status'] = 'FAIL'
                                break
                        else:
                            self.log('save_qr', "Application not found after QR save", True)
                            self.results['save_qr']['status'] = 'FAIL'
                    else:
                        self.log('save_qr', "Could not verify QR save", True)
                        self.results['save_qr']['status'] = 'FAIL'
                else:
                    self.log('save_qr', "QR save failed", True)
                    self.results['save_qr']['status'] = 'FAIL'
                    return False
            else:
                self.log('save_qr', f"Request failed with status {response.status_code}: {response.text}", True)
                self.results['save_qr']['status'] = 'FAIL'
                return False
                
            # Test with invalid app ID
            invalid_qr_data = {
                "id": "invalid_id_123",
                "qr_text_manual": "TEST_DATA"
            }
            
            response = requests.post(f"{API_BASE}/save_qr_from_app.php?token={self.token}", 
                                   json=invalid_qr_data, timeout=10)
            if response.status_code == 400:
                self.log('save_qr', "Invalid app ID correctly rejected")
            else:
                self.log('save_qr', f"WARNING: Invalid app ID handling unexpected: {response.status_code}")
                
            return True
            
        except Exception as e:
            self.log('save_qr', f"Exception during save QR test: {str(e)}", True)
            self.results['save_qr']['status'] = 'FAIL'
            return False
    
    def test_update_status_api(self):
        """Test POST /api/update_status.php"""
        print("\n=== Testing Update Status API ===")
        
        if not self.token or not self.test_app_id:
            self.log('update_status', "No token or app ID available - skipping test", True)
            self.results['update_status']['status'] = 'SKIP'
            return False
            
        try:
            # Test updating status
            update_data = {
                "id": self.test_app_id,
                "status": "success",
                "name": "Updated Name",
                "mobile_no": "9999999999",
                "reason": "Test update"
            }
            
            response = requests.post(f"{API_BASE}/update_status.php?token={self.token}", 
                                   json=update_data, timeout=10)
            self.log('update_status', f"Update status request sent for app ID: {self.test_app_id}")
            self.log('update_status', f"Response status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                self.log('update_status', f"Response: {json.dumps(data, indent=2)}")
                
                if data.get('success'):
                    self.log('update_status', "Status updated successfully")
                    
                    # Verify update by checking the application
                    list_response = requests.get(f"{API_BASE}/list_processing.php?token={self.token}", timeout=10)
                    if list_response.status_code == 200:
                        list_data = list_response.json()
                        for app in list_data.get('data', []):
                            if app['id'] == self.test_app_id:
                                if (app.get('status') == 'success' and 
                                    app.get('name') == 'Updated Name' and
                                    app.get('mobile_no') == '9999999999'):
                                    self.log('update_status', "Application fields updated correctly")
                                    self.results['update_status']['status'] = 'PASS'
                                else:
                                    self.log('update_status', f"Fields not updated correctly: status={app.get('status')}, name={app.get('name')}", True)
                                    self.results['update_status']['status'] = 'FAIL'
                                break
                        else:
                            self.log('update_status', "Application not found after update", True)
                            self.results['update_status']['status'] = 'FAIL'
                    else:
                        self.log('update_status', "Could not verify status update", True)
                        self.results['update_status']['status'] = 'FAIL'
                else:
                    self.log('update_status', "Status update failed", True)
                    self.results['update_status']['status'] = 'FAIL'
                    return False
            else:
                self.log('update_status', f"Request failed with status {response.status_code}: {response.text}", True)
                self.results['update_status']['status'] = 'FAIL'
                return False
                
            return True
            
        except Exception as e:
            self.log('update_status', f"Exception during update status test: {str(e)}", True)
            self.results['update_status']['status'] = 'FAIL'
            return False
    
    def test_clean_qr_api(self):
        """Test GET /api/clean_qr.php"""
        print("\n=== Testing Clean QR API ===")
        
        if not self.token or not self.test_app_id:
            self.log('clean_qr', "No token or app ID available - skipping test", True)
            self.results['clean_qr']['status'] = 'SKIP'
            return False
            
        try:
            # Test cleaning QR
            response = requests.get(f"{API_BASE}/clean_qr.php?token={self.token}&id={self.test_app_id}", timeout=10)
            self.log('clean_qr', f"Clean QR request sent for app ID: {self.test_app_id}")
            self.log('clean_qr', f"Response status: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                self.log('clean_qr', f"Response: {json.dumps(data, indent=2)}")
                
                if data.get('success'):
                    self.log('clean_qr', "QR cleaned successfully")
                    
                    # Verify QR was cleaned by checking the application
                    list_response = requests.get(f"{API_BASE}/list_processing.php?token={self.token}", timeout=10)
                    if list_response.status_code == 200:
                        list_data = list_response.json()
                        for app in list_data.get('data', []):
                            if app['id'] == self.test_app_id:
                                if not app.get('qr_file') and not app.get('qr_created_at'):
                                    self.log('clean_qr', "QR data cleaned successfully")
                                    self.results['clean_qr']['status'] = 'PASS'
                                else:
                                    self.log('clean_qr', "QR data not cleaned properly", True)
                                    self.results['clean_qr']['status'] = 'FAIL'
                                break
                        else:
                            self.log('clean_qr', "Application not found after QR clean", True)
                            self.results['clean_qr']['status'] = 'FAIL'
                    else:
                        self.log('clean_qr', "Could not verify QR clean", True)
                        self.results['clean_qr']['status'] = 'FAIL'
                else:
                    self.log('clean_qr', "QR clean failed", True)
                    self.results['clean_qr']['status'] = 'FAIL'
                    return False
            else:
                self.log('clean_qr', f"Request failed with status {response.status_code}: {response.text}", True)
                self.results['clean_qr']['status'] = 'FAIL'
                return False
                
            return True
            
        except Exception as e:
            self.log('clean_qr', f"Exception during clean QR test: {str(e)}", True)
            self.results['clean_qr']['status'] = 'FAIL'
            return False
    
    def test_qr_auto_cleanup(self):
        """Test automatic QR cleanup after 50 seconds"""
        print("\n=== Testing QR Auto-Cleanup (50 second rule) ===")
        
        if not self.token or not self.test_app_id:
            print("No token or app ID available - skipping auto-cleanup test")
            return False
            
        try:
            # First save a QR
            qr_data = {
                "id": self.test_app_id,
                "qr_text_manual": "AUTO_CLEANUP_TEST_QR"
            }
            
            response = requests.post(f"{API_BASE}/save_qr_from_app.php?token={self.token}", 
                                   json=qr_data, timeout=10)
            
            if response.status_code == 200 and response.json().get('success'):
                print("QR saved for auto-cleanup test")
                
                # Check that QR exists
                list_response = requests.get(f"{API_BASE}/list_processing.php?token={self.token}", timeout=10)
                if list_response.status_code == 200:
                    list_data = list_response.json()
                    for app in list_data.get('data', []):
                        if app['id'] == self.test_app_id and app.get('qr_file'):
                            print("QR confirmed to exist before cleanup test")
                            break
                    else:
                        print("QR not found - cannot test auto-cleanup")
                        return False
                
                print("Waiting 51 seconds to test auto-cleanup...")
                time.sleep(51)
                
                # Check if QR is auto-cleaned
                list_response = requests.get(f"{API_BASE}/list_processing.php?token={self.token}", timeout=10)
                if list_response.status_code == 200:
                    list_data = list_response.json()
                    for app in list_data.get('data', []):
                        if app['id'] == self.test_app_id:
                            if not app.get('qr_file') and not app.get('qr_created_at'):
                                print("✅ QR auto-cleanup working correctly (50 second rule)")
                                return True
                            else:
                                print("❌ QR auto-cleanup failed - QR still exists after 51 seconds")
                                return False
                    
                print("Application not found during auto-cleanup test")
                return False
            else:
                print("Could not save QR for auto-cleanup test")
                return False
                
        except Exception as e:
            print(f"Exception during auto-cleanup test: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend tests"""
        print(f"Starting Chandana Enterprise Backend API Tests")
        print(f"Backend URL: {BASE_URL}")
        print(f"API Base: {API_BASE}")
        print("=" * 60)
        
        # Run tests in order
        tests = [
            self.test_login_api,
            self.test_list_applications_api,
            self.test_save_qr_api,
            self.test_update_status_api,
            self.test_clean_qr_api,
        ]
        
        for test in tests:
            try:
                test()
            except Exception as e:
                print(f"Unexpected error in {test.__name__}: {str(e)}")
        
        # Optional: Test auto-cleanup (takes 51 seconds)
        print("\n" + "=" * 60)
        print("Optional: Testing QR auto-cleanup (takes 51 seconds)")
        user_input = input("Run auto-cleanup test? (y/N): ").strip().lower()
        if user_input == 'y':
            self.test_qr_auto_cleanup()
        
        # Print summary
        self.print_summary()
    
    def print_summary(self):
        """Print test results summary"""
        print("\n" + "=" * 60)
        print("TEST RESULTS SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.results)
        passed = sum(1 for r in self.results.values() if r['status'] == 'PASS')
        failed = sum(1 for r in self.results.values() if r['status'] == 'FAIL')
        skipped = sum(1 for r in self.results.values() if r['status'] == 'SKIP')
        
        for test_name, result in self.results.items():
            status_icon = {
                'PASS': '✅',
                'FAIL': '❌', 
                'SKIP': '⏭️',
                'PENDING': '⏳'
            }.get(result['status'], '❓')
            
            print(f"{status_icon} {test_name.replace('_', ' ').title()}: {result['status']}")
            
            # Show error details for failed tests
            if result['status'] == 'FAIL':
                for detail in result['details']:
                    if 'ERROR:' in detail:
                        print(f"    {detail}")
        
        print(f"\nTotal: {total_tests} | Passed: {passed} | Failed: {failed} | Skipped: {skipped}")
        
        if failed > 0:
            print(f"\n❌ {failed} test(s) failed - Backend has issues that need fixing")
            return False
        elif passed == total_tests:
            print(f"\n✅ All {passed} tests passed - Backend is working correctly")
            return True
        else:
            print(f"\n⚠️  Some tests were skipped - Partial testing completed")
            return True

if __name__ == "__main__":
    tester = BackendTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)