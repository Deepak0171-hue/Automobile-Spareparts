"""Views for cart and order management."""
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters

from .models import Cart, CartItem, Order
from .serializers import (
    CartSerializer, CartItemSerializer, AddToCartSerializer,
    OrderSerializer, CreateOrderSerializer,
)
from api.permissions import IsAdminUser


class CartView(APIView):
    """
    GET  /api/cart/  — View cart
    POST /api/cart/  — Add item to cart
    """

    permission_classes = [permissions.IsAuthenticated]

    def get_cart(self, user):
        cart, _ = Cart.objects.get_or_create(user=user)
        return cart

    def get(self, request):
        cart = self.get_cart(request.user)
        serializer = CartSerializer(cart, context={'request': request})
        return Response(serializer.data)

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cart = self.get_cart(request.user)
        product_id = serializer.validated_data['product_id']
        quantity = serializer.validated_data['quantity']

        from products.models import Product
        product = Product.objects.get(id=product_id)
        cart_item, created = CartItem.objects.get_or_create(cart=cart, product=product)
        if not created:
            cart_item.quantity = quantity
        else:
            cart_item.quantity = quantity
        cart_item.save()

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class CartItemView(APIView):
    """
    PUT    /api/cart/items/{id}/  — Update quantity
    DELETE /api/cart/items/{id}/  — Remove item
    """

    permission_classes = [permissions.IsAuthenticated]

    def get_item(self, request, pk):
        return CartItem.objects.get(id=pk, cart__user=request.user)

    def put(self, request, pk):
        try:
            item = self.get_item(request, pk)
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found.'}, status=status.HTTP_404_NOT_FOUND)

        quantity = request.data.get('quantity', 1)
        if quantity < 1:
            return Response({'error': 'Quantity must be at least 1.'}, status=status.HTTP_400_BAD_REQUEST)
        if quantity > item.product.stock:
            return Response({'error': f'Only {item.product.stock} available.'}, status=status.HTTP_400_BAD_REQUEST)

        item.quantity = quantity
        item.save()
        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)

    def delete(self, request, pk):
        try:
            item = self.get_item(request, pk)
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found.'}, status=status.HTTP_404_NOT_FOUND)
        item.delete()
        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)


class OrderViewSet(viewsets.ModelViewSet):
    """
    GET  /api/orders/       — List orders
    POST /api/orders/       — Place order
    GET  /api/orders/{id}/  — Order detail
    """

    serializer_class = OrderSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status']
    ordering = ['-created_at']

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated and getattr(user, 'is_admin_user', False):
            return Order.objects.select_related('user', 'payment').prefetch_related('items')
        return Order.objects.filter(user=user).select_related('payment').prefetch_related('items')

    def get_permissions(self):
        if self.action in ('update', 'partial_update', 'destroy'):
            return [IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_serializer_class(self):
        if self.action == 'create':
            return CreateOrderSerializer
        return OrderSerializer

    def create(self, request, *args, **kwargs):
        serializer = CreateOrderSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['patch'], permission_classes=[IsAdminUser])
    def status(self, request, pk=None):
        """PATCH /api/orders/{id}/status/ — Admin: update order status."""
        order = self.get_object()
        new_status = request.data.get('status')
        valid_statuses = [s[0] for s in Order.Status.choices]
        if new_status not in valid_statuses:
            return Response({'error': f'Invalid status. Choose from: {valid_statuses}'}, status=400)
        order.status = new_status
        order.save(update_fields=['status'])
        return Response(OrderSerializer(order).data)
