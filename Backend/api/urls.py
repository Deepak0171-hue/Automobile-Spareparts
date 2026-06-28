"""Central API URL routing."""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from products.views import CategoryViewSet, BrandViewSet, ProductViewSet, ReviewViewSet
from orders.views import OrderViewSet, CartView, CartItemView
from users.views import (
    RegisterView, ProfileView, ChangePasswordView,
    ForgotPasswordView, ResetPasswordView, LogoutView,
    UserListView, UserDetailView,
)
from api.views import DashboardView

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'brands', BrandViewSet, basename='brand')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'reviews', ReviewViewSet, basename='review')
router.register(r'orders', OrderViewSet, basename='order')

urlpatterns = [
    # JWT Authentication
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    path('auth/profile/', ProfileView.as_view(), name='profile'),
    path('auth/change-password/', ChangePasswordView.as_view(), name='change_password'),
    path('auth/forgot-password/', ForgotPasswordView.as_view(), name='forgot_password'),
    path('auth/reset-password/', ResetPasswordView.as_view(), name='reset_password'),
    path('auth/users/', UserListView.as_view(), name='user_list'),
    path('auth/users/<int:pk>/', UserDetailView.as_view(), name='user_detail'),

    # Cart
    path('cart/', CartView.as_view(), name='cart'),
    path('cart/items/<int:pk>/', CartItemView.as_view(), name='cart_item'),

    # Admin Dashboard
    path('dashboard/', DashboardView.as_view(), name='dashboard'),

    # Router URLs
    path('', include(router.urls)),
]
