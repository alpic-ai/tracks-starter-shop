from django import forms
from django.core.validators import RegexValidator

from payments.gateway import Card


class CheckoutForm(forms.Form):
    email = forms.EmailField()
    name = forms.CharField(max_length=200)
    address_line = forms.CharField(label='Address', max_length=200)
    city = forms.CharField(max_length=100)
    postal_code = forms.CharField(max_length=20)
    country = forms.CharField(max_length=100)
    card_number = forms.CharField(
        max_length=23,
        widget=forms.TextInput(attrs={'inputmode': 'numeric', 'autocomplete': 'cc-number', 'placeholder': '4242 4242 4242 4242'}),
    )
    card_expiry = forms.CharField(
        label='Expiry',
        validators=[RegexValidator(r'^(0[1-9]|1[0-2])/\d{2}$', 'Use MM/YY.')],
        widget=forms.TextInput(attrs={'autocomplete': 'cc-exp', 'placeholder': 'MM/YY'}),
    )
    card_cvc = forms.CharField(
        label='CVC',
        validators=[RegexValidator(r'^\d{3,4}$', 'Use the 3 or 4 digits on the back.')],
        widget=forms.TextInput(attrs={'inputmode': 'numeric', 'autocomplete': 'cc-csc'}),
    )

    CUSTOMER_FIELDS = ['email', 'name', 'address_line', 'city', 'postal_code', 'country']

    def customer(self):
        return {field: self.cleaned_data[field] for field in self.CUSTOMER_FIELDS}

    def card(self):
        return Card(self.cleaned_data['card_number'], self.cleaned_data['card_expiry'], self.cleaned_data['card_cvc'])
