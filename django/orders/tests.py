import base64
from io import StringIO

from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse

from catalog.models import Product
from outbox.models import Email

from .models import Order

ADMIN_AUTH = {'HTTP_AUTHORIZATION': 'Basic ' + base64.b64encode(b'admin:admin').decode()}


class CheckoutTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed', stdout=StringIO())

    def setUp(self):
        self.product = Product.objects.get(slug='ethiopia-yirgacheffe')
        self.client.post(reverse('cart:add', args=[self.product.pk]), {'quantity': 2})

    def pay(self, card_number):
        return self.client.post(reverse('orders:checkout'), {
            'email': 'marie@example.com',
            'name': 'Marie Curie',
            'address_line': '11 Rue Pierre et Marie Curie',
            'city': 'Paris',
            'postal_code': '75005',
            'country': 'France',
            'card_number': card_number,
            'card_expiry': '12/40',
            'card_cvc': '123',
        })

    def test_paying_creates_the_order(self):
        response = self.pay('4242 4242 4242 4242')

        order = Order.objects.get(number='BL-1004')
        self.assertRedirects(response, order.get_absolute_url())
        self.assertEqual(order.status, Order.Status.PAID)
        self.assertEqual(order.total, 3790)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 38)
        self.assertEqual(self.client.get(reverse('cart:detail')).context['lines'], [])
        email = Email.objects.get(subject='Order BL-1004 confirmed')
        self.assertEqual(email.to, 'marie@example.com')
        self.assertIn('2 × Ethiopia Yirgacheffe  €33.00', email.body)
        self.assertIn('Total €37.90', email.body)

    def test_a_declined_card_creates_no_order(self):
        response = self.pay('4000 0000 0000 0002')

        self.assertContains(response, 'Your card was declined.')
        self.assertFalse(Order.objects.filter(number='BL-1004').exists())
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 40)
        self.assertEqual([line.quantity for line in self.client.get(reverse('cart:detail')).context['lines']], [2])


class OrderStatusTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed', stdout=StringIO())

    def move(self, number, status):
        return self.client.post(reverse('dashboard:order_status', args=[number]), {'status': status}, **ADMIN_AUTH)

    def test_cancelling_a_paid_order_puts_its_stock_back(self):
        self.move('BL-1003', 'cancelled')

        self.assertEqual(Order.objects.get(number='BL-1003').status, Order.Status.CANCELLED)
        self.assertEqual(Product.objects.get(slug='sencha-uji').stock, 26)
        self.assertEqual(Product.objects.get(slug='stoneware-mug').stock, 26)

    def test_a_shipped_order_cannot_be_cancelled(self):
        self.move('BL-1002', 'cancelled')

        self.assertEqual(Order.objects.get(number='BL-1002').status, Order.Status.SHIPPED)
        self.assertEqual(Product.objects.get(slug='burr-grinder').stock, 4)
