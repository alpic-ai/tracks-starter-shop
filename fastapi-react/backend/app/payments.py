"""Fake payment gateway: a real provider's client replaces this module."""

import re
from datetime import UTC, datetime

DECLINED_CARD = "4000000000000002"


class PaymentRefused(Exception):
    pass


def charge(number: str, expiry: str, cvc: str, amount: int) -> None:
    digits = number.replace(" ", "")
    if (
        not _passes_luhn(digits)
        or _expired(expiry)
        or not re.fullmatch(r"\d{3,4}", cvc)
    ):
        raise PaymentRefused("Check your card details.")
    if digits == DECLINED_CARD:
        raise PaymentRefused("Your card was declined.")


def _passes_luhn(digits: str) -> bool:
    if not digits.isdigit() or not 12 <= len(digits) <= 19:
        return False
    total = 0
    for position, digit in enumerate(reversed(digits)):
        value = int(digit) * (2 if position % 2 else 1)
        total += value - 9 if value > 9 else value
    return total % 10 == 0


def _expired(expiry: str) -> bool:
    match = re.fullmatch(r"(\d{2})/(\d{2})", expiry.strip())
    if match is None or not 1 <= int(match[1]) <= 12:
        return True
    today = datetime.now(UTC).date()
    return (2000 + int(match[2]), int(match[1])) < (today.year, today.month)
