import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { messageAPI } from '../services/api';
import encryptionService from '../services/encryption';
import websocketService from '../services/websocket';

export default function ChatScreen({ route, navigation }) {
  const { username } = route.params;
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [currentUsername, setCurrentUsername] = useState('');
  const flatListRef = useRef(null);

  useEffect(() => {
    navigation.setOptions({ title: username });
    loadCurrentUser();
    loadMessages();

    const messageListener = (message) => {
      if (message.sender_username === username) {
        handleIncomingMessage(message);
      }
    };

    websocketService.addMessageListener(messageListener);

    return () => {
      websocketService.removeMessageListener(messageListener);
    };
  }, [username]);

  const loadCurrentUser = async () => {
    const user = await AsyncStorage.getItem('username');
    setCurrentUsername(user);
  };

  const loadMessages = async () => {
    try {
      const response = await messageAPI.getConversation(username);
      const decryptedMessages = [];
      
      for (const msg of response) {
        try {
          const plaintext = await encryptionService.decryptMessage(
            msg.sender_username,
            msg.encrypted_content,
            msg.message_header
          );
          decryptedMessages.push({
            ...msg,
            text: plaintext,
          });
        } catch (error) {
          console.error('Decryption error:', error);
          decryptedMessages.push({
            ...msg,
            text: '[Encrypted message]',
          });
        }
      }
      
      setMessages(decryptedMessages);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleIncomingMessage = async (message) => {
    try {
      const plaintext = await encryptionService.decryptMessage(
        message.sender_username,
        message.encrypted_content,
        message.message_header
      );
      
      setMessages(prev => [...prev, {
        ...message,
        text: plaintext,
      }]);
    } catch (error) {
      console.error('Failed to decrypt incoming message:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const messageText = inputText;
    setInputText('');

    try {
      const { encrypted_content, message_header } = await encryptionService.encryptMessage(
        username,
        messageText
      );

      websocketService.sendMessage(username, encrypted_content, message_header);

      setMessages(prev => [...prev, {
        text: messageText,
        sender_username: currentUsername,
        created_at: new Date().toISOString(),
      }]);
    } catch (error) {
      console.error('Failed to send message:', error);
      setInputText(messageText);
    }
  };

  const renderMessage = ({ item }) => {
    const isOwnMessage = item.sender_username === currentUsername;
    
    return (
      <View
        style={[
          styles.messageBubble,
          isOwnMessage ? styles.ownMessage : styles.otherMessage,
        ]}
      >
        <Text style={styles.messageText}>{item.text}</Text>
        <Text style={styles.messageTime}>
          {new Date(item.created_at).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          multiline
          maxLength={1000}
        />
        <TouchableOpacity
          style={styles.sendButton}
          onPress={sendMessage}
          disabled={!inputText.trim()}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  messagesList: {
    padding: 15,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
  },
  ownMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
  },
  messageText: {
    fontSize: 16,
    color: '#333',
  },
  messageTime: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  input: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
