import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  SafeAreaView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const ChatScreen = ({ route, navigation }) => {
  const { chatId, otherUser, suggestionType, skills, jobTitle } = route.params;
  const { chats, addMessage, currentUser, createChat, transferTokens, addTokenTransaction } = useApp();
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(chatId);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [tokenAmount, setTokenAmount] = useState('');
  const flatListRef = useRef(null);

  useEffect(() => {
    // If we have otherUser but no chatId, create a new chat
    if (otherUser && !chatId) {
      createNewChat();
    } else if (chatId) {
      const chat = chats.find(c => c.id === chatId);
      if (chat) {
        setMessages(chat.messages || []);
        setCurrentChatId(chatId);
      }
    }
  }, [chats, chatId, otherUser]);

  const createNewChat = async () => {
    if (otherUser) {
      const newChat = await createChat([currentUser.id, otherUser.id]);
      if (newChat) {
        setCurrentChatId(newChat.id);
        setMessages(newChat.messages || []);
        
        // Send initial message based on suggestion type
        if (suggestionType) {
          const initialMessage = getInitialMessage();
          if (initialMessage) {
            await addMessage(newChat.id, {
              senderId: currentUser.id,
              text: initialMessage,
            });
          }
        }
      }
    }
  };

  const getInitialMessage = () => {
    if (suggestionType === 'teach_opportunity' && skills) {
      return `Hi! I'd love to teach you ${skills.join(', ')}. When would be a good time to start?`;
    } else if (suggestionType === 'learn_opportunity' && skills) {
      return `Hi! I'm interested in learning ${skills.join(', ')} from you. Would you be available to help me?`;
    } else if (jobTitle) {
      return `Hi! I'm interested in the "${jobTitle}" position. I'd love to learn more about the role and discuss how I can contribute.`;
    }
    return null;
  };

  const handleSendMessage = async () => {
    if (messageText.trim() && currentChatId) {
      const message = {
        senderId: currentUser.id,
        text: messageText.trim(),
      };

      const newMessage = await addMessage(currentChatId, message);
      if (newMessage) {
        setMessageText('');
        // Scroll to bottom
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    }
  };

  const handleTokenTransfer = async () => {
    const amount = parseInt(tokenAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid token amount.');
      return;
    }

    if (amount > (currentUser?.tokens || 100)) {
      Alert.alert('Insufficient Tokens', 'You don\'t have enough tokens for this transfer.');
      return;
    }

    try {
      const result = await transferTokens(currentUser.id, otherUser.id, amount);
      if (result) {
        // Add transaction message to chat
        await addTokenTransaction(currentChatId, currentUser.id, otherUser.id, amount);
        
        // Update messages to show the transaction
        const transactionMessage = {
          id: Date.now().toString(),
          type: 'token_transaction',
          senderId: currentUser.id,
          recipientId: otherUser.id,
          amount: amount,
          timestamp: new Date().toISOString(),
        };
        
        setMessages(prev => [...prev, transactionMessage]);
        
        Alert.alert('Success', `You sent ${amount} tokens to ${otherUser.name}!`);
        setShowTokenModal(false);
        setTokenAmount('');
        
        // Scroll to bottom
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } else {
        Alert.alert('Error', 'Failed to transfer tokens. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to transfer tokens. Please try again.');
    }
  };

  const renderMessage = ({ item }) => {
    const isCurrentUser = item.senderId === currentUser.id;
    
    // Handle token transaction messages
    if (item.type === 'token_transaction') {
      const isSender = item.senderId === currentUser.id;
      const isRecipient = item.recipientId === currentUser.id;
      
      return (
        <View style={styles.transactionContainer}>
          <View style={styles.transactionMessage}>
            <Ionicons name="logo-bitcoin" size={20} color="#FFD700" />
            <Text style={styles.transactionText}>
              {isSender 
                ? `You sent ${item.amount} tokens to ${otherUser.name}`
                : isRecipient 
                ? `${otherUser.name} sent you ${item.amount} tokens`
                : `Token transfer of ${item.amount} tokens`
              }
            </Text>
          </View>
          <Text style={styles.transactionTime}>
            {new Date(item.timestamp).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </Text>
        </View>
      );
    }
    
    return (
      <View style={[
        styles.messageContainer,
        isCurrentUser ? styles.currentUserMessage : styles.otherUserMessage
      ]}>
        <Text style={[
          styles.messageText,
          isCurrentUser ? styles.currentUserMessageText : styles.otherUserMessageText
        ]}>
          {item.text}
        </Text>
        <Text style={[
          styles.messageTime,
          isCurrentUser ? styles.currentUserMessageTime : styles.otherUserMessageTime
        ]}>
          {new Date(item.timestamp).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => navigation.navigate('UserProfile', { user: otherUser })}
          >
            <View style={styles.profileImageContainer}>
              <Text style={styles.profileImageText}>
                {otherUser.avatar || otherUser.name.charAt(0)}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesListContent}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />

        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.tokenButton}
            onPress={() => setShowTokenModal(true)}
          >
            <Ionicons name="logo-bitcoin" size={20} color="#FFD700" />
          </TouchableOpacity>
          <TextInput
            style={styles.textInput}
            value={messageText}
            onChangeText={setMessageText}
            placeholder="Type a message..."
            placeholderTextColor="#999"
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={handleSendMessage}
            blurOnSubmit={false}
          />
          <TouchableOpacity
            style={[styles.sendButton, !messageText.trim() && styles.sendButtonDisabled]}
            onPress={handleSendMessage}
            disabled={!messageText.trim()}
          >
            <Ionicons 
              name="send" 
              size={20} 
              color={messageText.trim() ? "white" : "#999"} 
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Token Transfer Modal */}
      <Modal
        visible={showTokenModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTokenModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Tokens</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowTokenModal(false)}
              >
                <Ionicons name="close" size={24} color="#FF6B6B" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalContent}>
              <Text style={styles.modalSubtitle}>
                Send tokens to {otherUser.name}
              </Text>
              <Text style={styles.balanceText}>
                Your balance: {currentUser?.tokens || 100} tokens
              </Text>
              
              <View style={styles.amountContainer}>
                <Ionicons name="logo-bitcoin" size={24} color="#FFD700" />
                <TextInput
                  style={styles.amountInput}
                  value={tokenAmount}
                  onChangeText={setTokenAmount}
                  placeholder="Enter amount"
                  placeholderTextColor="#999"
                  keyboardType="numeric"
                />
                <Text style={styles.tokenLabel}>tokens</Text>
              </View>
              
              <View style={styles.quickAmounts}>
                <TouchableOpacity
                  style={styles.quickAmountButton}
                  onPress={() => setTokenAmount('5')}
                >
                  <Text style={styles.quickAmountText}>5</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickAmountButton}
                  onPress={() => setTokenAmount('10')}
                >
                  <Text style={styles.quickAmountText}>10</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickAmountButton}
                  onPress={() => setTokenAmount('25')}
                >
                  <Text style={styles.quickAmountText}>25</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickAmountButton}
                  onPress={() => setTokenAmount('50')}
                >
                  <Text style={styles.quickAmountText}>50</Text>
                </TouchableOpacity>
              </View>
              
              <TouchableOpacity
                style={styles.sendTokenButton}
                onPress={handleTokenTransfer}
              >
                <LinearGradient
                  colors={['#FFD700', '#FFA500']}
                  style={styles.sendTokenButtonGradient}
                >
                  <Ionicons name="send" size={20} color="white" />
                  <Text style={styles.sendTokenButtonText}>Send Tokens</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 10,
    zIndex: 1000,
  },
  backButton: {
    padding: 5,
  },
  profileButton: {
    padding: 5,
  },
  profileImageContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  profileImageText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  messagesList: {
    flex: 1,
  },
  messagesListContent: {
    padding: 15,
    flexGrow: 1,
  },
  messageContainer: {
    maxWidth: '80%',
    marginBottom: 15,
  },
  currentUserMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    borderBottomRightRadius: 5,
  },
  otherUserMessage: {
    alignSelf: 'flex-start',
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    borderBottomLeftRadius: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  currentUserMessageText: {
    color: 'white',
  },
  otherUserMessageText: {
    color: '#333',
  },
  messageTime: {
    fontSize: 12,
    marginTop: 5,
  },
  currentUserMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'right',
  },
  otherUserMessageTime: {
    color: '#999',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    minHeight: 60,
    maxHeight: 120,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
    minHeight: 40,
    fontSize: 16,
    color: '#333',
    textAlignVertical: 'top',
  },
  sendButton: {
    backgroundColor: '#FF6B6B',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  tokenButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  transactionContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  transactionMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  transactionText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
    fontWeight: '500',
  },
  transactionTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 20,
    width: '90%',
    maxWidth: 400,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    padding: 20,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  balanceText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 20,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 20,
  },
  amountInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  tokenLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  quickAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  quickAmountButton: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  quickAmountText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  sendTokenButton: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  sendTokenButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  sendTokenButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default ChatScreen;
