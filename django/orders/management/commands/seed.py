import json

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils.dateparse import parse_datetime

from catalog.models import Category, Product
from discounts.models import DiscountCode
from orders.models import Order, OrderLine
from outbox.models import Email


class Command(BaseCommand):
    help = 'Load the categories, products, discount codes, orders and emails of seed.json into an empty database.'

    @transaction.atomic
    def handle(self, *args, **options):
        if Product.objects.exists():
            raise CommandError('The database already holds products: seed only loads into an empty one.')

        seed = json.loads((settings.BASE_DIR / 'seed.json').read_text())

        categories = {
            category.slug: category
            for category in Category.objects.bulk_create(Category(**data) for data in seed['categories'])
        }
        products = {
            product.slug: product
            for product in Product.objects.bulk_create(
                Product(**{**data, 'category': categories[data['category']]}) for data in seed['products']
            )
        }
        DiscountCode.objects.bulk_create(
            DiscountCode(
                code=data['code'].upper(),
                percent_off=data['percentOff'],
                amount_off=data['amountOff'],
                minimum_subtotal=data['minimumSubtotal'],
                active=data['active'],
            )
            for data in seed['discountCodes']
        )
        for data in seed['orders']:
            order = Order.objects.create(
                number=data['number'],
                email=data['email'],
                name=data['name'],
                address_line=data['address']['line'],
                city=data['address']['city'],
                postal_code=data['address']['postalCode'],
                country=data['address']['country'],
                discount_code=data['discountCode'] or '',
                subtotal=data['subtotal'],
                discount=data['discount'],
                shipping=data['shipping'],
                total=data['total'],
                status=data['status'],
                created_at=parse_datetime(data['createdAt']),
            )
            OrderLine.objects.bulk_create(
                OrderLine(
                    order=order,
                    product=products[line['product']],
                    name=line['name'],
                    unit_price=line['unitPrice'],
                    quantity=line['quantity'],
                )
                for line in data['lines']
            )
        Email.objects.bulk_create(
            Email(to=data['to'], subject=data['subject'], body=data['body'], created_at=parse_datetime(data['createdAt']))
            for data in seed['emails']
        )

        self.stdout.write(self.style.SUCCESS(
            f'Seeded {len(categories)} categories, {len(products)} products, {len(seed["discountCodes"])} discount codes, '
            f'{len(seed["orders"])} orders and {len(seed["emails"])} emails.'
        ))
