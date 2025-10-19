from django.urls import path
from .views import (
    RegisterView, LoginView, UserProfileView, UserPublicKeyView,
    ContactListView, UserSearchView
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('public-key/<str:username>/', UserPublicKeyView.as_view(), name='public-key'),
    path('contacts/', ContactListView.as_view(), name='contacts'),
    path('search/', UserSearchView.as_view(), name='user-search'),
]
