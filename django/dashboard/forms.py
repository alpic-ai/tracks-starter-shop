from decimal import Decimal

from django import forms

from catalog.models import Product
from discounts.models import DiscountCode


class EuroField(forms.DecimalField):
    def __init__(self, **kwargs):
        super().__init__(max_digits=10, decimal_places=2, min_value=0, **kwargs)

    def prepare_value(self, value):
        if isinstance(value, int):
            return Decimal(value).scaleb(-2)
        return value

    def clean(self, value):
        euros = super().clean(value)
        return None if euros is None else int(euros * 100)


class ProductForm(forms.ModelForm):
    price = EuroField(label='Price (€)')

    class Meta:
        model = Product
        fields = ['name', 'slug', 'category', 'emoji', 'description', 'price', 'stock', 'active']


class DiscountCodeForm(forms.ModelForm):
    amount_off = EuroField(label='Amount off (€)', required=False)
    minimum_subtotal = EuroField(label='Minimum subtotal (€)', initial=0)

    class Meta:
        model = DiscountCode
        fields = ['code', 'percent_off', 'amount_off', 'minimum_subtotal', 'active']
        labels = {'percent_off': 'Percent off'}

    def clean_code(self):
        return self.cleaned_data['code'].strip().upper()
