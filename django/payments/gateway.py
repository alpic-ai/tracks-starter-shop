from dataclasses import dataclass

from django.utils import timezone

DECLINED_NUMBERS = {'4000000000000002'}


class PaymentFailed(Exception):
    pass


@dataclass
class Card:
    number: str
    expiry: str
    cvc: str

    @property
    def digits(self):
        return ''.join(self.number.split())


def charge(amount, card):
    if not passes_luhn(card.digits) or has_expired(card.expiry):
        raise PaymentFailed('Check your card details.')
    if card.digits in DECLINED_NUMBERS:
        raise PaymentFailed('Your card was declined.')


def passes_luhn(digits):
    if not digits.isdigit() or not 12 <= len(digits) <= 19:
        return False
    checksum = 0
    for position, digit in enumerate(reversed(digits)):
        value = int(digit) * (2 if position % 2 else 1)
        checksum += value - 9 if value > 9 else value
    return checksum % 10 == 0


def has_expired(expiry):
    month, year = expiry.split('/')
    today = timezone.now().date()
    return (2000 + int(year), int(month)) < (today.year, today.month)
