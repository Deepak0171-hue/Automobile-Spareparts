"""Serializers for cart and order management."""
from decimal import Decimal
from django.db import transaction
from rest_framework import serializers
from products.models import Product
from .models import Cart, CartItem, Order, OrderItem, Payment


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    product_image = serializers.ImageField(source='product.image', read_only=True)
    unit_price = serializers.DecimalField(source='product.effective_price', max_digits=10, decimal_places=2, read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    in_stock = serializers.BooleanField(source='product.in_stock', read_only=True)
    available_stock = serializers.IntegerField(source='product.stock', read_only=True)

    class Meta:
        model = CartItem
        fields = (
            'id', 'product', 'product_name', 'product_slug', 'product_image',
            'quantity', 'unit_price', 'subtotal', 'in_stock', 'available_stock', 'added_at',
        )
        read_only_fields = ('id', 'added_at')


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_items = serializers.IntegerField(read_only=True)

    class Meta:
        model = Cart
        fields = ('id', 'items', 'total_price', 'total_items', 'updated_at')
        read_only_fields = ('id', 'updated_at')


class AddToCartSerializer(serializers.Serializer):
    """Add or update item in cart."""

    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, default=1)

    def validate_product_id(self, value):
        try:
            product = Product.objects.get(id=value, is_active=True)
        except Product.DoesNotExist:
            raise serializers.ValidationError('Product not found.')
        return value

    def validate(self, attrs):
        product = Product.objects.get(id=attrs['product_id'])
        if attrs['quantity'] > product.stock:
            raise serializers.ValidationError({'quantity': f'Only {product.stock} items available.'})
        return attrs


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'product_name', 'product_sku', 'quantity', 'unit_price', 'subtotal')
        read_only_fields = fields


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ('id', 'method', 'status', 'transaction_id', 'amount', 'paid_at', 'created_at')
        read_only_fields = fields


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Order
        fields = (
            'id', 'order_number', 'user', 'user_name', 'status', 'items', 'payment',
            'shipping_address', 'shipping_city', 'shipping_state', 'shipping_postal_code',
            'shipping_country', 'phone', 'subtotal', 'shipping_cost', 'tax', 'total',
            'notes', 'created_at', 'updated_at',
        )
        read_only_fields = (
            'id', 'order_number', 'user', 'subtotal', 'shipping_cost', 'tax', 'total',
            'created_at', 'updated_at',
        )


class CreateOrderSerializer(serializers.Serializer):
    """Place order from cart."""

    shipping_address = serializers.CharField()
    shipping_city = serializers.CharField()
    shipping_state = serializers.CharField()
    shipping_postal_code = serializers.CharField()
    shipping_country = serializers.CharField(default='India')
    phone = serializers.CharField()
    payment_method = serializers.ChoiceField(choices=Payment.Method.choices, default=Payment.Method.COD)
    notes = serializers.CharField(required=False, allow_blank=True)

    SHIPPING_COST = Decimal('99.00')
    TAX_RATE = Decimal('0.18')  # 18% GST

    @transaction.atomic
    def create(self, validated_data):
        user = self.context['request'].user
        cart, _ = Cart.objects.get_or_create(user=user)

        if not cart.items.exists():
            raise serializers.ValidationError('Cart is empty.')

        # Validate stock
        for item in cart.items.select_related('product'):
            if item.quantity > item.product.stock:
                raise serializers.ValidationError(
                    f'Insufficient stock for {item.product.name}. Available: {item.product.stock}'
                )

        subtotal = cart.total_price
        shipping_cost = self.SHIPPING_COST if subtotal < Decimal('500') else Decimal('0')
        tax = (subtotal * self.TAX_RATE).quantize(Decimal('0.01'))
        total = subtotal + shipping_cost + tax

        order = Order.objects.create(
            user=user,
            shipping_address=validated_data['shipping_address'],
            shipping_city=validated_data['shipping_city'],
            shipping_state=validated_data['shipping_state'],
            shipping_postal_code=validated_data['shipping_postal_code'],
            shipping_country=validated_data.get('shipping_country', 'India'),
            phone=validated_data['phone'],
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            tax=tax,
            total=total,
            notes=validated_data.get('notes', ''),
        )

        for item in cart.items.select_related('product'):
            product = item.product
            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                product_sku=product.sku,
                quantity=item.quantity,
                unit_price=product.effective_price,
                subtotal=item.subtotal,
            )
            # Deduct inventory
            product.stock -= item.quantity
            product.save(update_fields=['stock'])

        Payment.objects.create(
            order=order,
            method=validated_data.get('payment_method', Payment.Method.COD),
            status=Payment.Status.PENDING,
            amount=total,
        )

        cart.items.all().delete()
        return order
