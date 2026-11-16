from django.test import TestCase


class AdminAuthTests(TestCase):
    def test_admin_asks_for_the_password(self):
        response = self.client.get('/admin')

        self.assertEqual(response.status_code, 401)
        self.assertIn('Basic', response['WWW-Authenticate'])
