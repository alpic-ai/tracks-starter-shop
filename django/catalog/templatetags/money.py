from django import template

register = template.Library()


@register.filter
def euros(cents):
    return f'€{cents // 100}.{cents % 100:02d}'
