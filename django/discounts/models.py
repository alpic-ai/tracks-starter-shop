from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models.functions import Upper

from catalog.templatetags.money import euros


class DiscountRefused(Exception):
    pass


class DiscountCode(models.Model):
    code = models.CharField(max_length=50, unique=True)
    percent_off = models.PositiveSmallIntegerField(
        null=True, blank=True, validators=[MinValueValidator(1), MaxValueValidator(100)]
    )
    amount_off = models.PositiveIntegerField(null=True, blank=True, help_text='In cents.')
    minimum_subtotal = models.PositiveIntegerField(default=0, help_text='In cents.')
    active = models.BooleanField(default=True)

    class Meta:
        ordering = ['code']
        constraints = [
            models.CheckConstraint(
                condition=models.Q(percent_off__isnull=False, amount_off__isnull=True)
                | models.Q(percent_off__isnull=True, amount_off__isnull=False),
                name='discount_is_percent_or_amount',
                violation_error_message='Give either a percent off or an amount off.',
            ),
            models.CheckConstraint(condition=models.Q(code=Upper('code')), name='discount_code_is_uppercase'),
        ]

    def __str__(self):
        return self.code

    @classmethod
    def find_for(cls, code, subtotal):
        discount_code = cls.objects.filter(code__iexact=code.strip()).first()
        if discount_code is None:
            raise DiscountRefused(f'The code {code.strip().upper()} does not exist.')
        if not discount_code.active:
            raise DiscountRefused(f'The code {discount_code.code} is no longer active.')
        if subtotal < discount_code.minimum_subtotal:
            raise DiscountRefused(
                f'The code {discount_code.code} needs a subtotal of {euros(discount_code.minimum_subtotal)} or more.'
            )
        return discount_code

    def discount_on(self, subtotal):
        if self.percent_off is not None:
            return subtotal * self.percent_off // 100
        return min(self.amount_off, subtotal)

    @property
    def summary(self):
        if self.percent_off is not None:
            return f'{self.percent_off}% off'
        return f'{euros(self.amount_off)} off'
