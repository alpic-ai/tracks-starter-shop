from django.shortcuts import get_object_or_404, render

from .models import Category, Product


def index(request):
    products = Product.objects.active().select_related('category')
    category = None
    if slug := request.GET.get('category'):
        category = get_object_or_404(Category, slug=slug)
        products = products.filter(category=category)
    if query := request.GET.get('q', '').strip():
        products = products.filter(name__icontains=query)
    return render(request, 'catalog/index.html', {'products': products, 'category': category, 'query': query})


def product(request, slug):
    product = get_object_or_404(Product.objects.active(), slug=slug)
    return render(request, 'catalog/product.html', {'product': product})
