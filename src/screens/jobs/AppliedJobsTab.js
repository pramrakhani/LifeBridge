import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';

const AppliedJobsTab = ({ navigation }) => {
  const { jobs, users, currentUser } = useApp();
  const [appliedJobs, setAppliedJobs] = useState([]);

  useEffect(() => {
    // Filter jobs where current user has applied
    const userApplications = jobs.filter(job => 
      job.applicants?.some(applicant => applicant.applicantId === currentUser?.id)
    ).map(job => {
      const application = job.applicants.find(applicant => applicant.applicantId === currentUser?.id);
      const poster = users.find(user => user.id === job.posterId);
      return {
        ...job,
        applicationStatus: application?.status || 'pending',
        applicationDate: application?.appliedAt || new Date().toISOString(),
        poster: poster || { name: 'Unknown User', avatar: null },
      };
    });
    
    setAppliedJobs(userApplications);
  }, [jobs, users, currentUser]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return '#4ECDC4';
      case 'declined': return '#FF6B6B';
      case 'pending': return '#FFA500';
      default: return '#999';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'accepted': return 'checkmark-circle';
      case 'declined': return 'close-circle';
      case 'pending': return 'time';
      default: return 'help-circle';
    }
  };

  const handleJobPress = (job) => {
    // Navigate to Job Details page
    navigation.navigate('JobDetails', { 
      job, 
      isApplied: true,
      applicationStatus: job.applicationStatus 
    });
  };

  const handleChatPress = (job) => {
    // Navigate to chat with job poster
    navigation.navigate('Chat', { 
      otherUser: job.poster,
      jobTitle: job.title 
    });
  };

  const renderJobCard = ({ item: job }) => {
    const statusColor = getStatusColor(job.applicationStatus);
    const statusIcon = getStatusIcon(job.applicationStatus);

    return (
      <TouchableOpacity
        style={styles.jobCard}
        onPress={() => handleJobPress(job)}
      >
        <View style={styles.jobHeader}>
          <View style={styles.jobTitleContainer}>
            <Text style={styles.jobTitle}>{job.title}</Text>
            <View style={styles.jobCategory}>
              <Text style={styles.jobCategoryText}>{job.category}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Ionicons name={statusIcon} size={16} color="white" />
            <Text style={styles.statusText}>
              {job.applicationStatus.charAt(0).toUpperCase() + job.applicationStatus.slice(1)}
            </Text>
          </View>
        </View>

        <View style={styles.posterInfo}>
          <View style={styles.posterAvatar}>
            {job.poster.avatar ? (
              <Text style={styles.posterInitial}>
                {job.poster.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            ) : (
              <Ionicons name="person" size={20} color="#666" />
            )}
          </View>
          <View style={styles.posterDetails}>
            <Text style={styles.posterName}>Posted by {job.poster.name}</Text>
            <Text style={styles.applicationDate}>
              Applied {new Date(job.applicationDate).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <Text style={styles.jobDescription} numberOfLines={2}>
          {job.description}
        </Text>

        <View style={styles.jobFooter}>
          <View style={styles.paymentInfo}>
            <Ionicons 
              name={job.paymentType === 'paid' ? 'cash' : 'swap-horizontal'} 
              size={16} 
              color="#FF6B6B" 
            />
            <Text style={styles.paymentText}>
              {job.paymentType === 'paid' ? job.amount : job.paymentType === 'token' ? job.amount : 'Skill Exchange'}
            </Text>
          </View>
          <View style={styles.locationInfo}>
            <Ionicons name="location" size={14} color="#666" />
            <Text style={styles.locationText}>{job.location}</Text>
          </View>
        </View>

        <View style={styles.actionContainer}>
          {job.applicationStatus === 'accepted' && (
            <TouchableOpacity
              style={styles.chatButton}
              onPress={() => handleChatPress(job)}
            >
              <LinearGradient
                colors={['#4ECDC4', '#44A08D']}
                style={styles.chatButtonGradient}
              >
                <Ionicons name="chatbubble" size={16} color="white" />
                <Text style={styles.chatButtonText}>Go to Chat</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
          
          {job.applicationStatus === 'pending' && (
            <View style={styles.pendingContainer}>
              <Ionicons name="time" size={20} color="#FFA500" />
              <Text style={styles.pendingText}>Awaiting Response</Text>
            </View>
          )}
          
          {job.applicationStatus === 'declined' && (
            <View style={styles.declinedContainer}>
              <Ionicons name="close-circle" size={20} color="#FF6B6B" />
              <Text style={styles.declinedText}>Application Declined</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="briefcase-outline" size={64} color="#CCC" />
      <Text style={styles.emptyTitle}>No Applied Jobs</Text>
      <Text style={styles.emptySubtitle}>
        You haven't applied to any jobs yet. Start exploring opportunities in Available Jobs!
      </Text>
    </View>
  );

  const renderStatsHeader = () => {
    const pendingCount = appliedJobs.filter(job => job.applicationStatus === 'pending').length;
    const acceptedCount = appliedJobs.filter(job => job.applicationStatus === 'accepted').length;
    const declinedCount = appliedJobs.filter(job => job.applicationStatus === 'declined').length;

    return (
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{appliedJobs.length}</Text>
          <Text style={styles.statLabel}>Total Applied</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#FFA500' }]}>{pendingCount}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#4ECDC4' }]}>{acceptedCount}</Text>
          <Text style={styles.statLabel}>Accepted</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: '#FF6B6B' }]}>{declinedCount}</Text>
          <Text style={styles.statLabel}>Declined</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {appliedJobs.length > 0 && renderStatsHeader()}
      
      <FlatList
        data={appliedJobs}
        renderItem={renderJobCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.jobsList}
        ListEmptyComponent={renderEmptyState}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  jobsList: {
    padding: 16,
    paddingTop: 0,
  },
  jobCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  jobTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  jobCategory: {
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  jobCategoryText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FF6B6B',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  posterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  posterAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  posterInitial: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  posterDetails: {
    flex: 1,
  },
  posterName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  applicationDate: {
    fontSize: 12,
    color: '#666',
  },
  jobDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
    marginLeft: 4,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  actionContainer: {
    alignItems: 'flex-end',
  },
  chatButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  chatButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chatButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  pendingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFF8E1',
    borderRadius: 8,
  },
  pendingText: {
    fontSize: 14,
    color: '#FFA500',
    marginLeft: 6,
    fontWeight: '500',
  },
  declinedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
  },
  declinedText: {
    fontSize: 14,
    color: '#FF6B6B',
    marginLeft: 6,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#CCC',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

export default AppliedJobsTab;
