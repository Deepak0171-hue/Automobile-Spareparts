"""Views for product catalog with search, filter, and pagination."""
from django.db.models import Avg
from rest_framework import viewsets, filters, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from .models import Category, Brand, Product, Review
from .serializers import (
    CategorySerializer, BrandSerializer,
    ProductListSerializer, ProductDetailSerializer, ReviewSerializer,
)
from api.permissions import IsAdminUser


class CategoryViewSet(viewsets.ModelViewSet):
    """CRUD for product categories."""

    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    lookup_field = 'slug'
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'description']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdminUser()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        if self.request.user.is_authenticated and getattr(self.request.user, 'is_admin_user', False):
            return Category.objects.all()
        return Category.objects.filter(is_active=True)


class BrandViewSet(viewsets.ModelViewSet):
    """CRUD for brands."""

    queryset = Brand.objects.filter(is_active=True)
    serializer_class = BrandSerializer
    lookup_field = 'slug'
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdminUser()]
        return [permissions.AllowAny()]


class ProductViewSet(viewsets.ModelViewSet):
    """
    Product CRUD with search, filtering, and pagination.
    GET /api/products/?search=brake&category=1&brand=2&min_price=100&max_price=5000
    """

    queryset = Product.objects.filter(is_active=True).select_related('category', 'brand')
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'brand', 'is_featured', 'vehicle_make']
    search_fields = ['name', 'sku', 'description', 'vehicle_make', 'vehicle_model']
    ordering_fields = ['price', 'name', 'created_at', 'stock']
    ordering = ['-created_at']
    lookup_field = 'slug'

    def get_serializer_class(self):
        if self.action in ('retrieve', 'create', 'update', 'partial_update'):
            return ProductDetailSerializer
        return ProductListSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdminUser()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = Product.objects.select_related('category', 'brand').annotate(
            avg_rating=Avg('reviews__rating')
        )
        if not (self.request.user.is_authenticated and getattr(self.request.user, 'is_admin_user', False)):
            qs = qs.filter(is_active=True)

        # Price range filters
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            qs = qs.filter(price__gte=min_price)
        if max_price:
            qs = qs.filter(price__lte=max_price)

        # In stock filter
        in_stock = self.request.query_params.get('in_stock')
        if in_stock == 'true':
            qs = qs.filter(stock__gt=0)

        return qs

    @action(detail=True, methods=['get'])
    def related(self, request, slug=None):
        """GET /api/products/{slug}/related/ — Related products in same category."""
        product = self.get_object()
        related = Product.objects.filter(
            category=product.category, is_active=True
        ).exclude(id=product.id)[:6]
        serializer = ProductListSerializer(related, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def review(self, request, slug=None):
        """POST /api/products/{slug}/review/ — Add a product review."""
        product = self.get_object()
        serializer = ReviewSerializer(data={**request.data, 'product': product.id}, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ReviewViewSet(viewsets.ModelViewSet):
    """Manage product reviews (admin moderation)."""

    queryset = Review.objects.select_related('product', 'user')
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_permissions(self):
        if self.action in ('update', 'partial_update', 'destroy'):
            return [IsAdminUser()]
        return super().get_permissions()
