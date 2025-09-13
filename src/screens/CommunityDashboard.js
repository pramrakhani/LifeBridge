import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

const CommunityDashboard = ({ navigation }) => {
  const { users, jobs, stories, chats } = useApp();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalStories: 0,
    totalConnections: 0,
    skillsExchanged: 0,
    jobsCompleted: 0,
    activeMentors: 0,
  });

  useEffect(() => {
    calculateStats();
  }, [users, jobs, stories, chats]);

  const calculateStats = () => {
    const totalUsers = users.length;
    const totalJobs = jobs.length;
    const totalStories = stories.length;
    const totalConnections = chats.length;
    
    const skillsExchanged = users.reduce((total, user) => 
      total + (user.stats?.skillsExchanged || 0), 0
    );
    
    const jobsCompleted = jobs.filter(job => job.status === 'completed').length;
    const activeMentors = users.filter(user => user.isMentor).length;

    setStats({
      totalUsers,
      totalJobs,
      totalStories,
      totalConnections,
      skillsExchanged,
      jobsCompleted,
      activeMentors,
    });
  };

  const StatCard = ({ title, value, icon, color, onPress }) => (
    <TouchableOpacity style={styles.statCard} onPress={onPress}>
      <LinearGradient
        colors={[color, `${color}80`]}
        style={styles.statGradient}
      >
        <Ionicons name={icon} size={32} color="white" />
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  const QuickAction = ({ title, description, icon, color, onPress }) => (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <View style={[styles.actionIcon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={24} color="white" />
      </View>
      <View style={styles.actionContent}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionDescription}>{description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#FF6B6B', '#FF8E8E', '#FFA8A8']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Community Dashboard</Text>
        <Text style={styles.headerSubtitle}>LifeBridge at a glance</Text>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Community Stats</Text>
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon="people"
            color="#4CAF50"
            onPress={() => navigation.navigate('Main', { screen: 'Skill Exchange' })}
          />
          <StatCard
            title="Active Jobs"
            value={stats.totalJobs}
            icon="briefcase"
            color="#FF9800"
            onPress={() => navigation.navigate('Main', { screen: 'Jobs' })}
          />
          <StatCard
            title="Stories Shared"
            value={stats.totalStories}
            icon="book"
            color="#2196F3"
            onPress={() => navigation.navigate('Main', { screen: 'Stories' })}
          />
          <StatCard
            title="Connections"
            value={stats.totalConnections}
            icon="link"
            color="#9C27B0"
            onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
          />
        </View>

        <Text style={styles.sectionTitle}>Impact Metrics</Text>
        <View style={styles.impactGrid}>
          <View style={styles.impactCard}>
            <Ionicons name="swap-horizontal" size={24} color="#4CAF50" />
            <Text style={styles.impactValue}>{stats.skillsExchanged}</Text>
            <Text style={styles.impactLabel}>Skills Exchanged</Text>
          </View>
          <View style={styles.impactCard}>
            <Ionicons name="checkmark-circle" size={24} color="#FF6B6B" />
            <Text style={styles.impactValue}>{stats.jobsCompleted}</Text>
            <Text style={styles.impactLabel}>Jobs Completed</Text>
          </View>
          <View style={styles.impactCard}>
            <Ionicons name="star" size={24} color="#FFD700" />
            <Text style={styles.impactValue}>{stats.activeMentors}</Text>
            <Text style={styles.impactLabel}>Active Mentors</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <QuickAction
            title="Post a Job"
            description="Share opportunities with the community"
            icon="add-circle"
            color="#FF6B6B"
            onPress={() => navigation.navigate('Main', { screen: 'Jobs' })}
          />
          <QuickAction
            title="Find Skills"
            description="Connect with people to learn or teach"
            icon="people"
            color="#4CAF50"
            onPress={() => navigation.navigate('Main', { screen: 'Skill Exchange' })}
          />
          <QuickAction
            title="Share Story"
            description="Inspire others with your experiences"
            icon="book"
            color="#2196F3"
            onPress={() => navigation.navigate('Main', { screen: 'Stories' })}
          />
          <QuickAction
            title="Update Profile"
            description="Keep your skills and interests current"
            icon="person"
            color="#9C27B0"
            onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
          />
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityCard}>
          <View style={styles.activityItem}>
            <Ionicons name="people" size={20} color="#4CAF50" />
            <Text style={styles.activityText}>
              {stats.totalConnections} new connections made this week
            </Text>
          </View>
          <View style={styles.activityItem}>
            <Ionicons name="briefcase" size={20} color="#FF9800" />
            <Text style={styles.activityText}>
              {stats.totalJobs} jobs posted this month
            </Text>
          </View>
          <View style={styles.activityItem}>
            <Ionicons name="book" size={20} color="#2196F3" />
            <Text style={styles.activityText}>
              {stats.totalStories} stories shared recently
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
    padding: 30,
    paddingTop: 50,
    paddingBottom: 30,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    marginTop: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 60) / 2,
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
  },
  statTitle: {
    fontSize: 14,
    color: 'white',
    marginTop: 5,
    textAlign: 'center',
  },
  impactGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  impactCard: {
    alignItems: 'center',
  },
  impactValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  impactLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  quickActions: {
    backgroundColor: 'white',
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  actionDescription: {
    fontSize: 14,
    color: '#666',
  },
  activityCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  activityText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 15,
    flex: 1,
  },
});

export default CommunityDashboard;
