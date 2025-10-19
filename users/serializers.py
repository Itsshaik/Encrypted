from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile, Contact


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']
        read_only_fields = ['id']


class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = UserProfile
        fields = ['id', 'user', 'identity_key', 'pre_key', 'signed_pre_key', 'signed_pre_key_signature', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    identity_key = serializers.CharField(write_only=True)
    pre_key = serializers.CharField(write_only=True)
    signed_pre_key = serializers.CharField(write_only=True)
    signed_pre_key_signature = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'identity_key', 'pre_key', 'signed_pre_key', 'signed_pre_key_signature']
    
    def create(self, validated_data):
        identity_key = validated_data.pop('identity_key')
        pre_key = validated_data.pop('pre_key')
        signed_pre_key = validated_data.pop('signed_pre_key')
        signed_pre_key_signature = validated_data.pop('signed_pre_key_signature')
        
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password']
        )
        
        UserProfile.objects.create(
            user=user,
            identity_key=identity_key,
            pre_key=pre_key,
            signed_pre_key=signed_pre_key,
            signed_pre_key_signature=signed_pre_key_signature
        )
        
        return user


class ContactSerializer(serializers.ModelSerializer):
    contact_user = UserSerializer(read_only=True)
    contact_username = serializers.CharField(write_only=True)
    
    class Meta:
        model = Contact
        fields = ['id', 'contact_user', 'contact_username', 'added_at']
        read_only_fields = ['id', 'added_at']
    
    def create(self, validated_data):
        contact_username = validated_data.pop('contact_username')
        user = self.context['request'].user
        
        try:
            contact_user = User.objects.get(username=contact_username)
        except User.DoesNotExist:
            raise serializers.ValidationError("User not found")
        
        if contact_user == user:
            raise serializers.ValidationError("Cannot add yourself as a contact")
        
        contact, created = Contact.objects.get_or_create(
            user=user,
            contact_user=contact_user
        )
        
        return contact
