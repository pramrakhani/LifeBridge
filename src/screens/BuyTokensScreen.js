import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const BuyTokensScreen = ({ navigation }) => {
  const { currentUser, addTokens } = useApp();
  const [customAmount, setCustomAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const tokenPackages = [
    { id: 1, amount: 50, price: '$4.99', bonus: 0, popular: false },
    { id: 2, amount: 100, price: '$9.99', bonus: 10, popular: true },
    { id: 3, amount: 250, price: '$19.99', bonus: 50, popular: false },
    { id: 4, amount: 500, price: '$39.99', bonus: 100, popular: false },
    { id: 5, amount: 1000, price: '$79.99', bonus: 200, popular: false },
  ];

  const handlePurchase = async (packageId, amount) => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newBalance = await addTokens(currentUser.id, amount);
      if (newBalance !== null) {
        Alert.alert(
          'Purchase Successful!',
          `You've received ${amount} tokens! Your new balance is ${newBalance} tokens.`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Error', 'Failed to process purchase. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Payment processing failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomPurchase = async () => {
    const amount = parseInt(customAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid token amount.');
      return;
    }
    
    if (amount > 10000) {
      Alert.alert('Amount Too High', 'Maximum purchase is 10,000 tokens at once.');
      return;
    }

    await handlePurchase('custom', amount);
    setCustomAmount('');
  };

  const renderTokenPackage = (pkg) => (
    <TouchableOpacity
      key={pkg.id}
      style={[styles.packageCard, pkg.popular && styles.popularCard]}
      onPress={() => handlePurchase(pkg.id, pkg.amount + pkg.bonus)}
      disabled={isLoading}
    >
      {pkg.popular && (
        <View style={styles.popularBadge}>
          <Text style={styles.popularText}>MOST POPULAR</Text>
        </View>
      )}
      
      <View style={styles.packageHeader}>
        <Ionicons name="logo-bitcoin" size={32} color="#FFD700" />
        <Text style={styles.packageAmount}>{pkg.amount}</Text>
        {pkg.bonus > 0 && (
          <Text style={styles.bonusText}>+{pkg.bonus} bonus</Text>
        )}
      </View>
      
      <Text style={styles.packagePrice}>{pkg.price}</Text>
      
      <View style={styles.packageFooter}>
        <Text style={styles.totalTokens}>
          {pkg.amount + pkg.bonus} tokens total
        </Text>
        <Ionicons name="arrow-forward" size={20} color="#FF6B6B" />
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#FF6B6B', '#FF8E8E', '#FFA8A8']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Buy Tokens</Text>
        <Text style={styles.headerSubtitle}>Your current balance: {currentUser?.tokens || 100} tokens</Text>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Token Packages</Text>
        <View style={styles.packagesGrid}>
          {tokenPackages.map(renderTokenPackage)}
        </View>

        <Text style={styles.sectionTitle}>Custom Amount</Text>
        <View style={styles.customCard}>
          <View style={styles.inputContainer}>
            <Ionicons name="logo-bitcoin" size={20} color="#FFD700" />
            <TextInput
              style={styles.amountInput}
              value={customAmount}
              onChangeText={setCustomAmount}
              placeholder="Enter amount"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
            <Text style={styles.tokenLabel}>tokens</Text>
          </View>
          
          <TouchableOpacity
            style={[styles.customButton, isLoading && styles.disabledButton]}
            onPress={handleCustomPurchase}
            disabled={isLoading}
          >
            <LinearGradient
              colors={isLoading ? ['#CCC', '#AAA'] : ['#FF6B6B', '#FF8E8E']}
              style={styles.customButtonGradient}
            >
              <Text style={styles.customButtonText}>
                {isLoading ? 'Processing...' : 'Purchase'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color="#2196F3" />
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>How Tokens Work</Text>
            <Text style={styles.infoText}>
              • Use tokens to pay for job applications and skill exchanges{'\n'}
              • Send tokens to other users as tips or payments{'\n'}
              • Earn tokens by completing jobs and helping others{'\n'}
              • Tokens never expire and are transferable
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    marginTop: 20,
  },
  packagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  packageCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    width: '48%',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    position: 'relative',
  },
  popularCard: {
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    left: 20,
    right: 20,
    backgroundColor: '#FF6B6B',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  popularText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  packageHeader: {
    alignItems: 'center',
    marginBottom: 12,
  },
  packageAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  bonusText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
    marginTop: 4,
  },
  packagePrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 12,
  },
  packageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalTokens: {
    fontSize: 12,
    color: '#666',
  },
  customCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 16,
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
  customButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.6,
  },
  customButtonGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  customButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default BuyTokensScreen;

