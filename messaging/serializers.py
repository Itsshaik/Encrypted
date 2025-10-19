from rest_framework import serializers
from .models import Message
from django.contrib.auth.models import User


class MessageSerializer(serializers.ModelSerializer):
    sender_username = serializers.CharField(source='sender.username', read_only=True)
    recipient_username = serializers.CharField(source='recipient.username', read_only=True)
    
    class Meta:
        model = Message
        fields = ['id', 'sender', 'sender_username', 'recipient', 'recipient_username', 
                  'encrypted_content', 'message_header', 'created_at', 'delivered_at', 'is_delivered']
        read_only_fields = ['id', 'sender', 'created_at', 'delivered_at', 'is_delivered']


class SendMessageSerializer(serializers.Serializer):
    recipient_username = serializers.CharField()
    encrypted_content = serializers.CharField()
    message_header = serializers.CharField()
    
    def create(self, validated_data):
        sender = self.context['request'].user
        recipient_username = validated_data['recipient_username']
        
        try:
            recipient = User.objects.get(username=recipient_username)
        except User.DoesNotExist:
            raise serializers.ValidationError("Recipient not found")
        
        message = Message.objects.create(
            sender=sender,
            recipient=recipient,
            encrypted_content=validated_data['encrypted_content'],
            message_header=validated_data['message_header']
        )
        
        return message
