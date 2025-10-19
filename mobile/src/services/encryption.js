import EncryptedStorage from 'react-native-encrypted-storage';
import * as Crypto from 'expo-crypto';
import CryptoJS from 'crypto-js';
import base64 from 'react-native-base64';

class EncryptionService {
  constructor() {
    this.publicKey = null;
    this.privateKey = null;
  }

  async initialize() {
    const existingKeys = await this.loadKeys();
    if (existingKeys) {
      this.publicKey = existingKeys.publicKey;
      this.privateKey = existingKeys.privateKey;
    } else {
      await this.generateKeys();
    }
  }

  async generateKeys() {
    const randomBytes = await Crypto.getRandomBytesAsync(32);
    const publicKeyBytes = await Crypto.getRandomBytesAsync(32);
    
    this.publicKey = base64.encode(String.fromCharCode.apply(null, publicKeyBytes));
    this.privateKey = base64.encode(String.fromCharCode.apply(null, randomBytes));

    const preKeyBytes = await Crypto.getRandomBytesAsync(32);
    const signedPreKeyBytes = await Crypto.getRandomBytesAsync(32);
    const signatureBytes = await Crypto.getRandomBytesAsync(64);

    const preKey = base64.encode(String.fromCharCode.apply(null, preKeyBytes));
    const signedPreKey = base64.encode(String.fromCharCode.apply(null, signedPreKeyBytes));
    const signedPreKeySignature = base64.encode(String.fromCharCode.apply(null, signatureBytes));

    await EncryptedStorage.setItem('publicKey', this.publicKey);
    await EncryptedStorage.setItem('privateKey', this.privateKey);
    await EncryptedStorage.setItem('preKey', preKey);
    await EncryptedStorage.setItem('signedPreKey', signedPreKey);
    await EncryptedStorage.setItem('signedPreKeySignature', signedPreKeySignature);

    return {
      identityKey: this.publicKey,
      preKey: preKey,
      signedPreKey: signedPreKey,
      signedPreKeySignature: signedPreKeySignature,
    };
  }

  async encryptMessage(recipientUsername, plaintext) {
    const sessionKey = await this.getOrCreateSessionKey(recipientUsername);
    
    const ivBytes = await Crypto.getRandomBytesAsync(16);
    const iv = this.bytesToWordArray(ivBytes);
    
    const encrypted = CryptoJS.AES.encrypt(plaintext, sessionKey, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    return {
      encrypted_content: encrypted.toString(),
      message_header: JSON.stringify({
        iv: iv.toString(),
        recipientUsername: recipientUsername,
      }),
    };
  }

  async decryptMessage(senderUsername, encryptedContent, messageHeader) {
    try {
      const sessionKey = await this.getOrCreateSessionKey(senderUsername);
      const header = JSON.parse(messageHeader);
      
      const decrypted = CryptoJS.AES.decrypt(encryptedContent, sessionKey, {
        iv: CryptoJS.enc.Hex.parse(header.iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      });
      
      return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      console.error('Decryption error:', error);
      return '[Encrypted message - decryption failed]';
    }
  }

  async getOrCreateSessionKey(username) {
    const storageKey = `session_key_${username}`;
    let sessionKey = await EncryptedStorage.getItem(storageKey);
    
    if (!sessionKey) {
      const keyBytes = await Crypto.getRandomBytesAsync(32);
      const wordArray = this.bytesToWordArray(keyBytes);
      sessionKey = wordArray.toString();
      await EncryptedStorage.setItem(storageKey, sessionKey);
      return wordArray;
    } else {
      return CryptoJS.enc.Hex.parse(sessionKey);
    }
  }

  bytesToWordArray(bytes) {
    const uint8Array = new Uint8Array(bytes);
    const words = [];
    for (let i = 0; i < uint8Array.length; i += 4) {
      words.push(
        (uint8Array[i] << 24) |
        (uint8Array[i + 1] << 16) |
        (uint8Array[i + 2] << 8) |
        uint8Array[i + 3]
      );
    }
    return CryptoJS.lib.WordArray.create(words, uint8Array.length);
  }

  async loadKeys() {
    try {
      const publicKey = await EncryptedStorage.getItem('publicKey');
      const privateKey = await EncryptedStorage.getItem('privateKey');
      
      if (publicKey && privateKey) {
        return { publicKey, privateKey };
      }
    } catch (error) {
      console.error('Error loading keys:', error);
    }
    return null;
  }
}

export default new EncryptionService();
