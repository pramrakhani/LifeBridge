import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// Import context
import { AppProvider } from './src/context/AppContext';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import SkillExchangeScreen from './src/screens/SkillExchangeScreen';
import JobsScreen from './src/screens/JobsScreen';
import StoriesScreen from './src/screens/StoriesScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ChatScreen from './src/screens/ChatScreen';
import AuthScreen from './src/screens/AuthScreen';
import CommunityDashboard from './src/screens/CommunityDashboard';
import JobDetailsScreen from './src/screens/JobDetailsScreen';
import BuyTokensScreen from './src/screens/BuyTokensScreen';
import UserProfileScreen from './src/screens/UserProfileScreen';
import JobSearchScreen from './src/screens/JobSearchScreen';
import JobAlertsScreen from './src/screens/JobAlertsScreen';
import JobAnalyticsScreen from './src/screens/JobAnalyticsScreen';

// Import components
import AISuggestions from './src/components/AISuggestions';
import NotificationCenter from './src/components/NotificationCenter';
import TokenDisplay from './src/components/TokenDisplay';
import { useApp } from './src/context/AppContext';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Notification Center Wrapper
const NotificationCenterWrapper = () => {
  const { notifications, markNotificationAsRead } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);

  // Show notifications when there are unread ones (for demo)
  useEffect(() => {
    if (notifications && notifications.length > 0) {
      const unreadCount = notifications.filter(n => !n.read).length;
      if (unreadCount > 0) {
        const timer = setTimeout(() => {
          setShowNotifications(true);
        }, 5000); // Show after 5 seconds
        return () => clearTimeout(timer);
      }
    }
  }, [notifications]);

  return (
    <NotificationCenter
      visible={showNotifications}
      onClose={() => setShowNotifications(false)}
      notifications={notifications}
      onMarkAsRead={markNotificationAsRead}
    />
  );
};

// Splash Screen Component
const SplashScreen = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={styles.splashContainer}>
      <LinearGradient
        colors={['#FF6B6B', '#FF8E8E', '#FFA8A8']}
        style={styles.splashGradient}
      >
        <Text style={styles.splashTitle}>LifeBridge</Text>
      </LinearGradient>
    </View>
  );
};

// Tab Navigator Component
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Skill Exchange') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Jobs') {
            iconName = focused ? 'briefcase' : 'briefcase-outline';
          } else if (route.name === 'Stories') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#FF6B6B',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: '#FF6B6B',
        },
        headerTintColor: 'white',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Skill Exchange" component={SkillExchangeScreen} />
      <Tab.Screen name="Jobs" component={JobsScreen} />
      <Tab.Screen name="Stories" component={StoriesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

// Main App Component
export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleSplashFinish = () => {
    setIsLoading(false);
    // For demo purposes, skip authentication
    // In a real app, you would check for existing auth tokens here
    setIsAuthenticated(true);
  };

  if (isLoading) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  if (!isAuthenticated) {
    return (
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="auto" />
          <Stack.Navigator
            screenOptions={{
              headerStyle: {
                backgroundColor: '#FF6B6B',
              },
              headerTintColor: 'white',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            <Stack.Screen 
              name="Auth" 
              component={AuthScreen}
              options={{ headerShown: false }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    );
  }

  return (
    <AppProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: '#FF6B6B',
            },
            headerTintColor: 'white',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Main" 
            component={TabNavigator} 
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Chat" 
            component={ChatScreen}
            options={({ route }) => ({
              title: route.params?.otherUser?.name || 'Chat',
            })}
          />
          <Stack.Screen 
            name="Community Dashboard" 
            component={CommunityDashboard}
            options={{ title: 'Community Dashboard' }}
          />
          <Stack.Screen 
            name="JobDetails" 
            component={JobDetailsScreen}
            options={{ title: 'Job Details' }}
          />
          <Stack.Screen 
            name="BuyTokens" 
            component={BuyTokensScreen}
            options={{ title: 'Buy Tokens' }}
          />
          <Stack.Screen 
            name="UserProfile" 
            component={UserProfileScreen}
            options={{ title: 'User Profile' }}
          />
          <Stack.Screen 
            name="JobSearch" 
            component={JobSearchScreen}
            options={{ title: 'Search Jobs' }}
          />
          <Stack.Screen 
            name="JobAlerts" 
            component={JobAlertsScreen}
            options={{ title: 'Job Alerts' }}
          />
          <Stack.Screen 
            name="JobAnalytics" 
            component={JobAnalyticsScreen}
            options={{ title: 'Job Analytics' }}
          />
        </Stack.Navigator>
        <AISuggestions />
        <NotificationCenterWrapper />
      </NavigationContainer>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  splashGradient: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
});