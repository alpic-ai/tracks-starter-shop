from django.db import models, transaction
from django.db.models import F
from django.template.loader import render_to_string
from django.urls import reverse
from django.utils import timezone

from catalog.models import Product
from outbox.models import Email


class InvalidTransition(Exception):
    pass


class Order(models.Model):
    class Status(models.TextChoices):
        PAID = 'paid'
        SHIPPED = 'shipped'
        DELIVERED = 'delivered'
        CANCELLED = 'cancelled'

    TRANSITIONS = {
        Status.PAID: [Status.SHIPPED, Status.CANCELLED],
        Status.SHIPPED: [Status.DELIVERED],
        Status.DELIVERED: [],
        Status.CANCELLED: [],
    }

    number = models.CharField(max_length=20, unique=True)
    email = models.EmailField()
    name = models.CharField(max_length=200)
    address_line = models.CharField(max_length=200)
    city = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    country = models.CharField(max_length=100)
    discount_code = models.CharField(max_length=50, blank=True)
    subtotal = models.PositiveIntegerField()
    discount = models.PositiveIntegerField(default=0)
    shipping = models.PositiveIntegerField()
    total = models.PositiveIntegerField()
    status = models.CharField(max_length=20, choices=Status, default=Status.PAID)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-created_at', '-id']

    def __str__(self):
        return self.number

    def get_absolute_url(self):
        return reverse('orders:detail', args=[self.number])

    @classmethod
    def next_number(cls):
        last = cls.objects.order_by('-id').values_list('number', flat=True).first()
        return f'BL-{int(last.removeprefix("BL-")) + 1 if last else 1001}'

    @property
    def first_name(self):
        return self.name.split()[0]

    @property
    def next_statuses(self):
        return self.TRANSITIONS[self.status]

    def move_to(self, status):
        if status not in self.next_statuses:
            raise InvalidTransition(f'Order {self.number} cannot go from {self.status} to {status}.')
        with transaction.atomic():
            self.status = status
            self.save(update_fields=['status'])
            if status == self.Status.CANCELLED:
                for line in self.lines.all():
                    Product.objects.filter(pk=line.product_id).update(stock=F('stock') + line.quantity)
            if status == self.Status.SHIPPED:
                self.send_email('shipped')

    def send_email(self, kind):
        Email.objects.create(
            to=self.email,
            subject=f'Order {self.number} {kind}',
            body=render_to_string(f'orders/emails/{kind}.txt', {'order': self}).strip(),
        )


class OrderLine(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='lines')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name='+')
    name = models.CharField(max_length=200)
    unit_price = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField()

    class Meta:
        ordering = ['id']

    @property
    def total(self):
        return self.unit_price * self.quantity
