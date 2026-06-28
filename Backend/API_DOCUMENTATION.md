# Automobile Spare Parts E-Commerce — API Documentation

Base URL: http://localhost:8000/api

## Authentication

All protected endpoints require JWT Bearer token:
Authorization: Bearer <access_token>

### Register — POST /auth/register/
### Login — POST /auth/login/
### Refresh — POST /auth/refresh/
### Logout — POST /auth/logout/
### Profile — GET/PATCH /auth/profile/
### Change Password — POST /auth/change-password/
### Forgot Password — POST /auth/forgot-password/
### Reset Password — POST /auth/reset-password/

## Products — GET/POST /products/
## Product Detail — GET/PUT/DELETE /products/{slug}/
## Related — GET /products/{slug}/related/
## Categories — GET /categories/
## Cart — GET/POST /cart/
## Cart Items — PUT/DELETE /cart/items/{id}/
## Orders — GET/POST /orders/
## Order Status — PATCH /orders/{id}/status/
## Dashboard — GET /dashboard/ (Admin)
## Users — GET /auth/users/ (Admin)
