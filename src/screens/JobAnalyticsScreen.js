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
import { useApp } from '../context/AppContext';
import TokenDisplay from '../components/TokenDisplay';

const JobAnalyticsScreen = ({ navigation }) => {
  const { jobs, currentUser } = useApp();

  // Calculate analytics for current user
  const userJobs = jobs.filter(job => job.postedBy === currentUser.name);
  const totalJobsPosted = userJobs.length;
  const totalApplications = userJobs.reduce((total, job) => total + (job.applicants?.length || 0), 0);
  const completedJobs = userJobs.filter(job => job.status === 'completed').length;
  const activeJobs = userJobs.filter(job => job.status === 'active').length;

  // Calculate category distribution
  const categoryStats = userJobs.reduce((acc, job) => {
    acc[job.category] = (acc[job.category] || 0) + 1;
    return acc;
  }, {});

  // Calculate payment type distribution
  const paymentStats = userJobs.reduce((acc, job) => {
    acc[job.paymentType] = (acc[job.paymentType] || 0) + 1;
    return acc;
  }, {});

  const renderStatCard = (icon, value, label, color) => (
    <View style={styles.statCard}>
      <LinearGradient
        colors={color}
        style={styles.statGradient}
      >
        <Ionicons name={icon} size={24} color="white" />
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </View>
  );

  const renderCategoryItem = (category, count, key) => (
    <View key={key} style={styles.categoryItem}>
      <Text style={styles.categoryName}>{category}</Text>
      <View style={styles.categoryBar}>
        <View 
          style={[
            styles.categoryBarFill, 
            { width: `${(count / totalJobsPosted) * 100}%` }
          ]} 
        />
      </View>
      <Text style={styles.categoryCount}>{count}</Text>
    </View>
  );

  const renderPaymentItem = (type, count, key) => (
    <View key={key} style={styles.paymentItem}>
      <View style={styles.paymentInfo}>
        <Ionicons 
          name={type === 'paid' ? 'cash' : type === 'token' ? 'logo-bitcoin' : 'swap-horizontal'} 
          size={20} 
          color="#FF6B6B" 
        />
        <Text style={styles.paymentName}>
          {type.charAt(0).toUpperCase() + type.slice(1)}
        </Text>
      </View>
      <Text style={styles.paymentCount}>{count}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Analytics</Text>
        <TokenDisplay navigation={navigation} />
      </View>

      {/* Overview Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.statsGrid}>
          {renderStatCard('briefcase', totalJobsPosted, 'Jobs Posted', ['#FF6B6B', '#FF8E8E'])}
          {renderStatCard('people', totalApplications, 'Applications', ['#4ECDC4', '#44A08D'])}
          {renderStatCard('checkmark-circle', completedJobs, 'Completed', ['#45B7D1', '#96C93D'])}
          {renderStatCard('trending-up', activeJobs, 'Active', ['#F093FB', '#F5576C'])}
        </View>
      </View>

      {/* Performance Metrics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Performance</Text>
        <View style={styles.metricsContainer}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>
              {totalJobsPosted > 0 ? Math.round((totalApplications / totalJobsPosted) * 10) / 10 : 0}
            </Text>
            <Text style={styles.metricLabel}>Avg Applications per Job</Text>
          </View>
          
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>
              {totalJobsPosted > 0 ? Math.round((completedJobs / totalJobsPosted) * 100) : 0}%
            </Text>
            <Text style={styles.metricLabel}>Completion Rate</Text>
          </View>
        </View>
      </View>

      {/* Category Distribution */}
      {Object.keys(categoryStats).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Jobs by Category</Text>
          <View style={styles.categoriesList}>
            {Object.entries(categoryStats).map(([category, count]) => 
              renderCategoryItem(category, count, category)
            )}
          </View>
        </View>
      )}

      {/* Payment Type Distribution */}
      {Object.keys(paymentStats).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Jobs by Payment Type</Text>
          <View style={styles.paymentList}>
            {Object.entries(paymentStats).map(([type, count]) => 
              renderPaymentItem(type, count, type)
            )}
          </View>
        </View>
      )}

      {/* Recent Jobs */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Jobs</Text>
        {userJobs.slice(0, 3).map((job) => (
          <TouchableOpacity 
            key={job.id} 
            style={styles.jobItem}
            onPress={() => navigation.navigate('JobDetails', { job })}
          >
            <View style={styles.jobInfo}>
              <Text style={styles.jobTitle}>{job.title}</Text>
              <Text style={styles.jobCategory}>{job.category}</Text>
            </View>
            <View style={styles.jobStats}>
              <Text style={styles.jobApplications}>
                {job.applicants?.length || 0} applications
              </Text>
              <Text style={styles.jobStatus}>{job.status}</Text>
            </View>
          </TouchableOpacity>
        ))}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 10,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  section: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: 12,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statGradient: {
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: 'white',
    marginTop: 4,
    textAlign: 'center',
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  categoriesList: {
    marginTop: 8,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 14,
    color: '#333',
    width: 80,
  },
  categoryBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    marginHorizontal: 12,
  },
  categoryBarFill: {
    height: '100%',
    backgroundColor: '#FF6B6B',
    borderRadius: 4,
  },
  categoryCount: {
    fontSize: 14,
    color: '#666',
    width: 30,
    textAlign: 'right',
  },
  paymentList: {
    marginTop: 8,
  },
  paymentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentName: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  paymentCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  jobItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  jobInfo: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  jobCategory: {
    fontSize: 12,
    color: '#666',
  },
  jobStats: {
    alignItems: 'flex-end',
  },
  jobApplications: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  jobStatus: {
    fontSize: 12,
    color: '#FF6B6B',
    fontWeight: '500',
  },
});

export default JobAnalyticsScreen;
