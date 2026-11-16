import base64
import binascii
import secrets

from django.conf import settings
from django.http import HttpResponse


class AdminBasicAuthMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if self.protects(request.path) and not self.authorized(request):
            response = HttpResponse('Authentication required.', status=401)
            response['WWW-Authenticate'] = 'Basic realm="Bean & Leaf admin"'
            return response
        return self.get_response(request)

    def protects(self, path):
        return path == '/admin' or path.startswith('/admin/')

    def authorized(self, request):
        scheme, _, credentials = request.headers.get('Authorization', '').partition(' ')
        if scheme.lower() != 'basic':
            return False
        try:
            user, _, password = base64.b64decode(credentials).decode().partition(':')
        except (binascii.Error, UnicodeDecodeError):
            return False
        return secrets.compare_digest(user, 'admin') and secrets.compare_digest(password, settings.ADMIN_PASSWORD)
