import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';

const OverviewTab = ({ navigation }) => {
  const { jobs } = useApp();


  const totalApplications = jobs.reduce((total, job) => total + (job.applicants?.length || 0), 0);
  const completedJobs = jobs.filter(job => job.status === 'completed').length;
  const activeJobs = jobs.filter(job => job.status === 'active').length;


  const handleQuickAction = (action) => {
    switch (action) {
      case 'post':
        // This will be handled by the parent JobsScreen
        break;
      case 'search':
        navigation.navigate('JobSearch');
        break;
      case 'alerts':
        navigation.navigate('JobAlerts');
        break;
      case 'analytics':
        navigation.navigate('JobAnalytics');
        break;
      default:
        break;
    }
  };


  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Stats Section */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Job Statistics</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <LinearGradient
              colors={['#FF6B6B', '#FF8E8E']}
              style={styles.statGradient}
            >
              <Ionicons name="briefcase" size={24} color="white" />
              <Text style={styles.statNumber}>{activeJobs}</Text>
              <Text style={styles.statLabel}>Active Jobs</Text>
            </LinearGradient>
          </View>
          
          <View style={styles.statCard}>
            <LinearGradient
              colors={['#4ECDC4', '#44A08D']}
              style={styles.statGradient}
            >
              <Ionicons name="people" size={24} color="white" />
              <Text style={styles.statNumber}>{totalApplications}</Text>
              <Text style={styles.statLabel}>Applications</Text>
            </LinearGradient>
          </View>
          
          <View style={styles.statCard}>
            <LinearGradient
              colors={['#45B7D1', '#96C93D']}
              style={styles.statGradient}
            >
              <Ionicons name="checkmark-circle" size={24} color="white" />
              <Text style={styles.statNumber}>{completedJobs}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </LinearGradient>
          </View>
          
          <View style={styles.statCard}>
            <LinearGradient
              colors={['#F093FB', '#F5576C']}
              style={styles.statGradient}
            >
              <Ionicons name="trending-up" size={24} color="white" />
              <Text style={styles.statNumber}>
                {totalApplications > 0 ? Math.round((completedJobs / totalApplications) * 100) : 0}%
              </Text>
              <Text style={styles.statLabel}>Success Rate</Text>
            </LinearGradient>
          </View>
        </View>
      </View>

      {/* Categories Section */}

      {/* Quick Actions */}
      <View style={styles.quickActionsSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity 
            style={styles.quickActionCard}
            onPress={() => handleQuickAction('post')}
          >
            <Ionicons name="add-circle" size={24} color="#FF6B6B" />
            <Text style={styles.quickActionText}>Post a Job</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionCard}
            onPress={() => handleQuickAction('search')}
          >
            <Ionicons name="search" size={24} color="#4ECDC4" />
            <Text style={styles.quickActionText}>Search Jobs</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionCard}
            onPress={() => handleQuickAction('alerts')}
          >
            <Ionicons name="notifications" size={24} color="#45B7D1" />
            <Text style={styles.quickActionText}>Job Alerts</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionCard}
            onPress={() => handleQuickAction('analytics')}
          >
            <Ionicons name="analytics" size={24} color="#F093FB" />
            <Text style={styles.quickActionText}>Analytics</Text>
          </TouchableOpacity>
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
  statsSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: 8,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statGradient: {
    padding: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 6,
  },
  statLabel: {
    fontSize: 10,
    color: 'white',
    marginTop: 2,
    textAlign: 'center',
  },
  quickActionsSection: {
    padding: 16,
    paddingTop: 0,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginTop: 6,
    textAlign: 'center',
  },
});

export default OverviewTab;
