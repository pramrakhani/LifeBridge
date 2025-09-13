import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const TokenDisplay = ({ navigation }) => {
  const { currentUser } = useApp();
  const tokenBalance = currentUser?.tokens || 100;

  const handleBuyTokens = () => {
    navigation.navigate('BuyTokens');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.tokenButton} onPress={handleBuyTokens}>
        <LinearGradient
          colors={['#FFD700', '#FFA500']}
          style={styles.tokenGradient}
        >
          <Ionicons name="logo-bitcoin" size={16} color="white" />
          <Text style={styles.tokenText}>{tokenBalance}</Text>
          <Ionicons name="add" size={14} color="white" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 10,
  },
  tokenButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  tokenGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 80,
    justifyContent: 'center',
  },
  tokenText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginHorizontal: 4,
  },
});

export default TokenDisplay;

