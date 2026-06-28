"""Serializers for product catalog."""
from rest_framework import serializers
from .models import Category, Brand, Product, Review


def get_product_average_rating(obj):
    """Return annotated avg_rating or compute from reviews."""
    rating = getattr(obj, 'avg_rating', None)
    if rating is not None:
        return round(float(rating), 1) if rating else 0
    return obj.average_rating


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'description', 'image', 'is_active', 'product_count', 'created_at')
        read_only_fields = ('id', 'created_at')

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ('id', 'name', 'slug', 'logo', 'description', 'is_active')
        read_only_fields = ('id',)


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Review
        fields = ('id', 'product', 'user', 'user_name', 'rating', 'title', 'comment', 'created_at')
        read_only_fields = ('id', 'user', 'created_at')

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for product listings."""

    category_name = serializers.CharField(source='category.name', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'sku', 'category', 'category_name',
            'brand', 'brand_name', 'price', 'discount_price', 'effective_price',
            'stock', 'image', 'vehicle_make', 'vehicle_model', 'vehicle_year',
            'is_featured', 'average_rating', 'in_stock',
        )

    def get_average_rating(self, obj):
        return get_product_average_rating(obj)


class ProductDetailSerializer(serializers.ModelSerializer):
    """Full product detail with reviews."""

    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    average_rating = serializers.SerializerMethodField()
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source='category', write_only=True, required=False
    )
    brand_id = serializers.PrimaryKeyRelatedField(
        queryset=Brand.objects.all(), source='brand', write_only=True, required=False, allow_null=True
    )

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'sku', 'description', 'category', 'category_id',
            'brand', 'brand_id', 'price', 'discount_price', 'effective_price',
            'stock', 'image', 'vehicle_make', 'vehicle_model', 'vehicle_year',
            'is_active', 'is_featured', 'reviews', 'average_rating', 'in_stock',
            'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def get_average_rating(self, obj):
        return get_product_average_rating(obj)
