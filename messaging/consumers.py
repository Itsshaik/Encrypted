import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import User
from .models import Message
from django.utils import timezone


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope["user"]
        
        if not self.user.is_authenticated:
            await self.close()
            return
        
        self.room_group_name = f'user_{self.user.id}'
        
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
    
    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )
    
    async def receive(self, text_data):
        data = json.loads(text_data)
        message_type = data.get('type')
        
        if message_type == 'send_message':
            recipient_username = data.get('recipient_username')
            encrypted_content = data.get('encrypted_content')
            message_header = data.get('message_header')
            
            message = await self.save_message(
                recipient_username, encrypted_content, message_header
            )
            
            if message:
                recipient = await self.get_user(recipient_username)
                
                await self.channel_layer.group_send(
                    f'user_{recipient.id}',
                    {
                        'type': 'chat_message',
                        'message': {
                            'id': message.id,
                            'sender_username': self.user.username,
                            'encrypted_content': encrypted_content,
                            'message_header': message_header,
                            'created_at': message.created_at.isoformat(),
                        }
                    }
                )
    
    async def chat_message(self, event):
        await self.send(text_data=json.dumps(event['message']))
    
    @database_sync_to_async
    def save_message(self, recipient_username, encrypted_content, message_header):
        try:
            recipient = User.objects.get(username=recipient_username)
            message = Message.objects.create(
                sender=self.user,
                recipient=recipient,
                encrypted_content=encrypted_content,
                message_header=message_header
            )
            return message
        except User.DoesNotExist:
            return None
    
    @database_sync_to_async
    def get_user(self, username):
        try:
            return User.objects.get(username=username)
        except User.DoesNotExist:
            return None
