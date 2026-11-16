from io import StringIO

from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse

from catalog.models import Product


class CartTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed', stdout=StringIO())

    def add(self, slug, quantity):
        product = Product.objects.get(slug=slug)
        return self.client.post(reverse('cart:add', args=[product.pk]), {'quantity': quantity}, follow=True)

    def apply(self, code):
        return self.client.post(reverse('cart:apply_discount'), {'code': code}, follow=True)

    def test_totals_with_a_percent_discount(self):
        self.add('ethiopia-yirgacheffe', 2)
        self.add('pour-over-dripper', 1)
        self.apply('welcome10')

        totals = self.client.get(reverse('cart:detail')).context['totals']

        self.assertEqual(
            (totals.subtotal, totals.discount, totals.shipping, totals.total),
            (5400, 540, 490, 5350),
        )

    def test_adding_more_than_the_stock_caps_the_quantity(self):
        response = self.add('brazil-cerrado', 5)

        self.assertEqual([line.quantity for line in response.context['lines']], [3])
        self.assertContains(response, 'Only 3 Brazil Cerrado left in stock')

    def test_refuses_a_code_under_its_minimum_or_inactive(self):
        self.add('paper-filters', 5)

        self.assertContains(self.apply('SAVE5'), 'needs a subtotal of €40.00 or more')
        self.assertContains(self.apply('SPRING'), 'is no longer active')
        self.assertIsNone(self.client.get(reverse('cart:detail')).context['totals'].discount_code)
