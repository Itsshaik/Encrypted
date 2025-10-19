from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    identity_key = models.TextField(help_text="Public identity key for encryption")
    pre_key = models.TextField(help_text="Pre-key for initial key exchange")
    signed_pre_key = models.TextField(help_text="Signed pre-key")
    signed_pre_key_signature = models.TextField(help_text="Signature for signed pre-key")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s profile"


class Contact(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='contacts')
    contact_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='contacted_by')
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'contact_user')

    def __str__(self):
        return f"{self.user.username} -> {self.contact_user.username}"
