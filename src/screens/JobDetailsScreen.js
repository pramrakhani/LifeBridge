import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const JobDetailsScreen = ({ route, navigation }) => {
  const { job, isApplied = false, applicationStatus } = route.params;
  const { users, currentUser, applyToJob, createChat } = useApp();
  const [poster, setPoster] = useState(null);
  const [hasApplied, setHasApplied] = useState(isApplied);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);

  useEffect(() => {
    const jobPoster = users.find(user => user.id === job.posterId);
    setPoster(jobPoster);
  }, [users, job.posterId]);

  const handleApply = async () => {
    try {
      const success = await applyToJob(job.id);
      if (success) {
        setHasApplied(true);
        Alert.alert(
          'Application Submitted!',
          'Your application has been submitted successfully.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Application Failed',
          'You have already applied to this job.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to submit application. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleChatPress = async () => {
    try {
      const chat = await createChat([currentUser.id, job.posterId]);
      if (chat) {
        navigation.navigate('Chat', { 
          otherUser: poster,
          jobTitle: job.title 
        });
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to start chat. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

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

  const renderActionButton = () => {
    if (isApplied) {
      switch (applicationStatus) {
        case 'accepted':
          return (
            <TouchableOpacity
              style={styles.chatButton}
              onPress={handleChatPress}
            >
              <LinearGradient
                colors={['#4ECDC4', '#44A08D']}
                style={styles.chatButtonGradient}
              >
                <Ionicons name="chatbubble" size={20} color="white" />
                <Text style={styles.chatButtonText}>Go to Chat</Text>
              </LinearGradient>
            </TouchableOpacity>
          );
        case 'declined':
          return (
            <View style={styles.declinedContainer}>
              <Ionicons name="close-circle" size={24} color="#FF6B6B" />
              <Text style={styles.declinedText}>Application Declined</Text>
            </View>
          );
        case 'pending':
          return (
            <View style={styles.pendingContainer}>
              <Ionicons name="time" size={24} color="#FFA500" />
              <Text style={styles.pendingText}>Awaiting Response</Text>
            </View>
          );
        default:
          return null;
      }
    } else {
      return (
        <TouchableOpacity
          style={styles.applyButton}
          onPress={handleApply}
          disabled={hasApplied}
        >
          <LinearGradient
            colors={hasApplied ? ['#E0E0E0', '#C0C0C0'] : ['#FF6B6B', '#FF8E8E']}
            style={styles.applyButtonGradient}
          >
            <Ionicons 
              name={hasApplied ? 'checkmark' : 'send'} 
              size={20} 
              color="white" 
            />
            <Text style={styles.applyButtonText}>
              {hasApplied ? 'Applied' : 'Apply Now'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      );
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Job Card */}
      <View style={styles.jobCard}>
        <View style={styles.jobHeader}>
          <Text style={styles.jobTitle}>{job.title}</Text>
          <View style={styles.jobCategory}>
            <Text style={styles.jobCategoryText}>{job.category}</Text>
          </View>
        </View>

        {isApplied && (
          <View style={styles.statusContainer}>
            <View style={[
              styles.statusBadge, 
              { backgroundColor: getStatusColor(applicationStatus) }
            ]}>
              <Ionicons 
                name={getStatusIcon(applicationStatus)} 
                size={16} 
                color="white" 
              />
              <Text style={styles.statusText}>
                {applicationStatus.charAt(0).toUpperCase() + applicationStatus.slice(1)}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.posterInfo}>
          <View style={styles.posterAvatar}>
            {poster?.avatar ? (
              <Text style={styles.posterInitial}>
                {poster.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            ) : (
              <Ionicons name="person" size={24} color="#666" />
            )}
          </View>
          <View style={styles.posterDetails}>
            <Text style={styles.posterName}>Posted by {poster?.name || 'Unknown User'}</Text>
            <Text style={styles.postedDate}>
              Posted {new Date(job.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <Text style={styles.jobDescription}>{job.description}</Text>

        <View style={styles.jobDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="cash" size={20} color="#FF6B6B" />
            <Text style={styles.detailLabel}>Payment:</Text>
            <Text style={styles.detailValue}>
              {job.paymentType === 'paid' ? `$${job.paymentAmount}` : 'Skill Exchange'}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Ionicons name="location" size={20} color="#666" />
            <Text style={styles.detailLabel}>Location:</Text>
            <Text style={styles.detailValue}>{job.location}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Ionicons name="folder" size={20} color="#666" />
            <Text style={styles.detailLabel}>Category:</Text>
            <Text style={styles.detailValue}>{job.category}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Ionicons name="people" size={20} color="#666" />
            <Text style={styles.detailLabel}>Applicants:</Text>
            <Text style={styles.detailValue}>
              {job.applicants?.length || 0} applied
            </Text>
          </View>
        </View>

        {job.requirements && job.requirements.length > 0 && (
          <View style={styles.requirementsSection}>
            <Text style={styles.sectionTitle}>Requirements</Text>
            {job.requirements.map((req, index) => (
              <View key={index} style={styles.requirementItem}>
                <Ionicons name="checkmark-circle" size={16} color="#4ECDC4" />
                <Text style={styles.requirementText}>{req}</Text>
              </View>
            ))}
          </View>
        )}

        {job.skills && job.skills.length > 0 && (
          <View style={styles.skillsSection}>
            <Text style={styles.sectionTitle}>Preferred Skills</Text>
            <View style={styles.skillsList}>
              {job.skills.map((skill, index) => (
                <View key={index} style={styles.skillTag}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Action Button */}
      <View style={styles.actionContainer}>
        {renderActionButton()}
      </View>

      {/* Job Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Ionicons name="eye" size={20} color="#666" />
          <Text style={styles.statLabel}>Views</Text>
          <Text style={styles.statValue}>{job.views || 0}</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="people" size={20} color="#666" />
          <Text style={styles.statLabel}>Applicants</Text>
          <Text style={styles.statValue}>{job.applicants?.length || 0}</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="time" size={20} color="#666" />
          <Text style={styles.statLabel}>Posted</Text>
          <Text style={styles.statValue}>
            {Math.floor((new Date() - new Date(job.createdAt)) / (1000 * 60 * 60 * 24))}d ago
          </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 32,
  },
  jobCard: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  jobTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  jobCategory: {
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  jobCategoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  statusContainer: {
    marginBottom: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  posterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  posterAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  posterInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
  },
  posterDetails: {
    flex: 1,
  },
  posterName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  postedDate: {
    fontSize: 14,
    color: '#666',
  },
  jobDescription: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
    marginBottom: 20,
  },
  jobDetails: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 12,
    marginRight: 8,
  },
  detailValue: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  requirementsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 16,
    color: '#555',
    marginLeft: 8,
    flex: 1,
  },
  skillsSection: {
    marginBottom: 20,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillTag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  skillText: {
    fontSize: 14,
    color: '#666',
  },
  actionContainer: {
    padding: 16,
  },
  applyButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  applyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  applyButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  chatButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  chatButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  chatButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  pendingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
  },
  pendingText: {
    fontSize: 16,
    color: '#FFA500',
    marginLeft: 8,
    fontWeight: '600',
  },
  declinedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#FFEBEE',
    borderRadius: 12,
  },
  declinedText: {
    fontSize: 16,
    color: '#FF6B6B',
    marginLeft: 8,
    fontWeight: '600',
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
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
});

export default JobDetailsScreen;
