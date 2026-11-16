from django.urls import path

from . import views

app_name = 'cart'

urlpatterns = [
    path('cart', views.detail, name='detail'),
    path('cart/add/<int:product_id>', views.add, name='add'),
    path('cart/update/<int:product_id>', views.update, name='update'),
    path('cart/remove/<int:product_id>', views.remove, name='remove'),
    path('cart/discount', views.apply_discount, name='apply_discount'),
    path('cart/discount/remove', views.remove_discount, name='remove_discount'),
]
