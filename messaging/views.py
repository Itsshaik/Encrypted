from rest_framework import generics, status
from rest_framework.response import Response
from django.db.models import Q
from django.utils import timezone
from .models import Message
from .serializers import MessageSerializer, SendMessageSerializer


class SendMessageView(generics.CreateAPIView):
    serializer_class = SendMessageSerializer
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        message = serializer.save()
        
        return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)


class MessageListView(generics.ListAPIView):
    serializer_class = MessageSerializer
    
    def get_queryset(self):
        user = self.request.user
        other_username = self.kwargs.get('username')
        
        messages = Message.objects.filter(
            Q(sender=user, recipient__username=other_username) |
            Q(sender__username=other_username, recipient=user)
        ).order_by('created_at')
        
        messages.filter(recipient=user, is_delivered=False).update(
            is_delivered=True,
            delivered_at=timezone.now()
        )
        
        return messages


class UndeliveredMessagesView(generics.ListAPIView):
    serializer_class = MessageSerializer
    
    def get_queryset(self):
        user = self.request.user
        messages = Message.objects.filter(recipient=user, is_delivered=False)
        messages.update(is_delivered=True, delivered_at=timezone.now())
        return messages
