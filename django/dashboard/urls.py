from django.urls import path

from . import views

app_name = 'dashboard'

urlpatterns = [
    path('admin', views.index, name='index'),
    path('admin/products', views.products, name='products'),
    path('admin/products/new', views.product_form, name='product_new'),
    path('admin/products/<int:pk>', views.product_form, name='product_edit'),
    path('admin/orders', views.orders, name='orders'),
    path('admin/orders/<str:number>', views.order, name='order'),
    path('admin/orders/<str:number>/status', views.order_status, name='order_status'),
    path('admin/discounts', views.discounts, name='discounts'),
    path('admin/discounts/new', views.discount_form, name='discount_new'),
    path('admin/discounts/<int:pk>', views.discount_form, name='discount_edit'),
    path('admin/discounts/<int:pk>/toggle', views.discount_toggle, name='discount_toggle'),
    path('admin/outbox', views.outbox, name='outbox'),
    path('admin/outbox/<int:pk>', views.email, name='email'),
]
