from django.urls import include, path

urlpatterns = [
    path('', include('catalog.urls')),
    path('', include('cart.urls')),
    path('', include('orders.urls')),
    path('', include('dashboard.urls')),
]
