from django.urls import path
from .views import SendMessageView, MessageListView, UndeliveredMessagesView

urlpatterns = [
    path('send/', SendMessageView.as_view(), name='send-message'),
    path('conversation/<str:username>/', MessageListView.as_view(), name='message-list'),
    path('undelivered/', UndeliveredMessagesView.as_view(), name='undelivered'),
]
