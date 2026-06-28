"""Admin dashboard statistics API."""
from django.db.models import Sum, Count
from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions

from products.models import Product, Category
from orders.models import Order
from api.permissions import IsAdminUser

User = get_user_model()


class DashboardView(APIView):
    """GET /api/dashboard/ — Admin dashboard statistics."""

    permission_classes = [IsAdminUser]

    def get(self, request):
        total_products = Product.objects.count()
        active_products = Product.objects.filter(is_active=True).count()
        low_stock = Product.objects.filter(stock__lte=5, stock__gt=0).count()
        out_of_stock = Product.objects.filter(stock=0).count()
        total_users = User.objects.filter(role=User.Role.CUSTOMER).count()
        total_orders = Order.objects.count()
        pending_orders = Order.objects.filter(status=Order.Status.PENDING).count()
        total_revenue = Order.objects.filter(
            status__in=[Order.Status.DELIVERED, Order.Status.SHIPPED, Order.Status.CONFIRMED]
        ).aggregate(total=Sum('total'))['total'] or 0

        recent_orders = Order.objects.select_related('user').order_by('-created_at')[:5]
        orders_data = [{
            'id': o.id,
            'order_number': o.order_number,
            'user': o.user.username,
            'total': str(o.total),
            'status': o.status,
            'created_at': o.created_at.isoformat(),
        } for o in recent_orders]

        low_stock_products = Product.objects.filter(stock__lte=5).order_by('stock')[:10]
        stock_data = [{
            'id': p.id,
            'name': p.name,
            'sku': p.sku,
            'stock': p.stock,
        } for p in low_stock_products]

        category_stats = Category.objects.annotate(
            product_count=Count('products')
        ).values('name', 'product_count')

        return Response({
            'stats': {
                'total_products': total_products,
                'active_products': active_products,
                'low_stock': low_stock,
                'out_of_stock': out_of_stock,
                'total_users': total_users,
                'total_orders': total_orders,
                'pending_orders': pending_orders,
                'total_revenue': str(total_revenue),
            },
            'recent_orders': orders_data,
            'low_stock_products': stock_data,
            'category_stats': list(category_stats),
        })
