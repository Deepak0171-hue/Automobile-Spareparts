"""Custom exception handler for consistent API error responses."""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """Return structured error responses."""
    response = exception_handler(exc, context)

    if response is not None:
        error_data = {
            'success': False,
            'error': response.data,
            'status_code': response.status_code,
        }
        response.data = error_data
    else:
        response = Response(
            {'success': False, 'error': 'Internal server error.', 'status_code': 500},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return response
