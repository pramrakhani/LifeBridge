import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../../context/AppContext';

const MyJobsTab = () => {
  const { jobs, currentUser, updateJobApplication, addNotification, deleteJob } = useApp();
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [deletingJobs, setDeletingJobs] = useState(new Set());

  // Filter jobs created by current user and not being deleted
  const myJobs = jobs.filter(job => 
    job.posterId === currentUser?.id && !deletingJobs.has(job.id)
  );

  const handleAcceptApplicant = async (jobId, applicantId) => {
    try {
      // Update the job application status
      const success = await updateJobApplication(jobId, applicantId, 'accepted');
      
      if (success) {
        // Find the applicant details
        const job = jobs.find(j => j.id === jobId);
        const applicant = job?.applicants?.find(a => a.userId === applicantId);
        
        if (applicant) {
          // Add notification for the applicant
          await addNotification({
            id: Date.now().toString(),
            type: 'job_accepted',
            title: 'Job Application Accepted!',
            message: `Congratulations! Your application for "${job.title}" has been accepted.`,
            data: {
              jobId,
              posterId: currentUser.id,
              posterName: currentUser.name,
            },
            timestamp: new Date().toISOString(),
            read: false,
          });
        }

        Alert.alert(
          'Applicant Accepted',
          'The applicant has been notified and can now start chatting with you.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to accept applicant. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleRejectApplicant = async (jobId, applicantId) => {
    try {
      const success = await updateJobApplication(jobId, applicantId, 'rejected');
      
      if (success) {
        Alert.alert(
          'Applicant Rejected',
          'The applicant has been notified.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to reject applicant. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleOpenChat = (applicant) => {
    // This would navigate to chat screen
    Alert.alert(
      'Open Chat',
      `Would you like to start a conversation with ${applicant.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Chat', onPress: () => {
          // Navigation would happen here
          console.log('Opening chat with:', applicant.name);
        }}
      ]
    );
  };

  const handleDeleteJob = (job) => {
    setJobToDelete(job);
    setShowDeleteModal(true);
  };

  const confirmDeleteJob = async () => {
    if (jobToDelete) {
      try {
        // Add to deleting set for animation
        setDeletingJobs(prev => new Set([...prev, jobToDelete.id]));
        
        // Wait for animation
        setTimeout(async () => {
          const success = await deleteJob(jobToDelete.id);
          if (success) {
            Alert.alert('Success', 'Job deleted successfully');
            // Remove from deleting set
            setDeletingJobs(prev => {
              const newSet = new Set(prev);
              newSet.delete(jobToDelete.id);
              return newSet;
            });
          } else {
            Alert.alert('Error', 'Failed to delete job');
            // Remove from deleting set on error
            setDeletingJobs(prev => {
              const newSet = new Set(prev);
              newSet.delete(jobToDelete.id);
              return newSet;
            });
          }
        }, 300); // Animation duration
        
        setShowDeleteModal(false);
        setJobToDelete(null);
      } catch (error) {
        Alert.alert('Error', 'Failed to delete job');
        // Remove from deleting set on error
        setDeletingJobs(prev => {
          const newSet = new Set(prev);
          newSet.delete(jobToDelete.id);
          return newSet;
        });
      }
    }
  };

  const renderApplicantCard = ({ item: applicant }) => {
    const isAccepted = applicant.status === 'accepted';
    const isRejected = applicant.status === 'rejected';
    const isPending = applicant.status === 'pending';

    return (
      <View style={[
        styles.applicantCard,
        isAccepted && styles.acceptedCard,
        isRejected && styles.rejectedCard
      ]}>
        <View style={styles.applicantHeader}>
          <View style={styles.applicantAvatar}>
            <Text style={styles.applicantInitial}>
              {applicant.name?.charAt(0)?.toUpperCase() || '?'}
            </Text>
          </View>
          <View style={styles.applicantInfo}>
            <Text style={styles.applicantName}>{applicant.name}</Text>
            <Text style={styles.applicantEmail}>{applicant.email}</Text>
            <View style={styles.applicantRating}>
              <Ionicons name="star" size={14} color="#FFD700" />
              <Text style={styles.ratingText}>{applicant.rating || '4.5'}</Text>
            </View>
          </View>
          <View style={styles.statusContainer}>
            <View style={[
              styles.statusBadge,
              isAccepted && styles.acceptedBadge,
              isRejected && styles.rejectedBadge,
              isPending && styles.pendingBadge
            ]}>
              <Text style={[
                styles.statusText,
                isAccepted && styles.acceptedText,
                isRejected && styles.rejectedText,
                isPending && styles.pendingText
              ]}>
                {isAccepted ? 'Accepted' : isRejected ? 'Rejected' : 'Pending'}
              </Text>
            </View>
          </View>
        </View>

        {applicant.skills && applicant.skills.length > 0 && (
          <View style={styles.skillsContainer}>
            <Text style={styles.skillsTitle}>Skills:</Text>
            <View style={styles.skillsList}>
              {applicant.skills.slice(0, 5).map((skill, index) => (
                <View key={index} style={styles.skillTag}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
              {applicant.skills.length > 5 && (
                <Text style={styles.moreSkills}>
                  +{applicant.skills.length - 5} more
                </Text>
              )}
            </View>
          </View>
        )}

        {applicant.message && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageLabel}>Application Message:</Text>
            <Text style={styles.messageText}>{applicant.message}</Text>
          </View>
        )}

        <View style={styles.actionButtons}>
          {isAccepted ? (
            <TouchableOpacity
              style={styles.chatButton}
              onPress={() => handleOpenChat(applicant)}
            >
              <LinearGradient
                colors={['#4ECDC4', '#44A08D']}
                style={styles.chatButtonGradient}
              >
                <Ionicons name="chatbubble" size={16} color="white" />
                <Text style={styles.chatButtonText}>Open Chat</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : isPending ? (
            <View style={styles.decisionButtons}>
              <TouchableOpacity
                style={styles.rejectButton}
                onPress={() => handleRejectApplicant(selectedJob.id, applicant.userId)}
              >
                <Ionicons name="close" size={16} color="#FF6B6B" />
                <Text style={styles.rejectButtonText}>Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.acceptButton}
                onPress={() => handleAcceptApplicant(selectedJob.id, applicant.userId)}
              >
                <LinearGradient
                  colors={['#4ECDC4', '#44A08D']}
                  style={styles.acceptButtonGradient}
                >
                  <Ionicons name="checkmark" size={16} color="white" />
                  <Text style={styles.acceptButtonText}>Accept</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.decisionButtons}>
              <TouchableOpacity
                style={styles.rejectButton}
                onPress={() => handleRejectApplicant(selectedJob.id, applicant.userId)}
              >
                <Ionicons name="close" size={16} color="#FF6B6B" />
                <Text style={styles.rejectButtonText}>Rejected</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderJobCard = ({ item: job }) => {
    const applicantCount = job.applicants?.length || 0;
    const pendingCount = job.applicants?.filter(a => a.status === 'pending').length || 0;
    const acceptedCount = job.applicants?.filter(a => a.status === 'accepted').length || 0;
    const isDeleting = deletingJobs.has(job.id);

    return (
      <TouchableOpacity
        style={[
          styles.jobCard,
          isDeleting && styles.deletingCard
        ]}
        onPress={() => {
          setSelectedJob(job);
          setShowApplicantsModal(true);
        }}
      >
        <View style={styles.jobHeader}>
          <Text style={styles.jobTitle}>{job.title}</Text>
          <View style={styles.jobStatus}>
            <Text style={styles.jobStatusText}>{job.status}</Text>
          </View>
        </View>

        <Text style={styles.jobDescription} numberOfLines={2}>
          {job.description}
        </Text>

        <View style={styles.jobStats}>
          <View style={styles.statItem}>
            <Ionicons name="people" size={16} color="#666" />
            <Text style={styles.statText}>{applicantCount} total</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="time" size={16} color="#FF6B6B" />
            <Text style={styles.statText}>{pendingCount} pending</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle" size={16} color="#4ECDC4" />
            <Text style={styles.statText}>{acceptedCount} accepted</Text>
          </View>
        </View>

        <View style={styles.jobFooter}>
          <Text style={styles.jobCategory}>{job.category}</Text>
          <View style={styles.jobActions}>
            <TouchableOpacity
              style={styles.deleteJobButton}
              onPress={() => handleDeleteJob(job)}
            >
              <Ionicons name="trash" size={16} color="#FF6B6B" />
            </TouchableOpacity>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Posted Jobs</Text>
        <Text style={styles.headerSubtitle}>
          Manage your job postings and review applicants
        </Text>
      </View>

      <FlatList
        data={myJobs}
        renderItem={renderJobCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.jobsList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="briefcase-outline" size={64} color="#CCC" />
            <Text style={styles.emptyTitle}>No jobs posted yet</Text>
            <Text style={styles.emptySubtitle}>
              Post your first job to start connecting with skilled community members
            </Text>
          </View>
        }
      />

      {/* Applicants Modal */}
      <Modal
        visible={showApplicantsModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowApplicantsModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {selectedJob?.title} - Applicants
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowApplicantsModal(false)}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={selectedJob?.applicants || []}
            renderItem={renderApplicantCard}
            keyExtractor={(item) => item.userId}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.applicantsList}
            ListEmptyComponent={
              <View style={styles.emptyApplicantsContainer}>
                <Ionicons name="people-outline" size={48} color="#CCC" />
                <Text style={styles.emptyApplicantsTitle}>No applicants yet</Text>
                <Text style={styles.emptyApplicantsSubtitle}>
                  Share your job to attract skilled applicants
                </Text>
              </View>
            }
          />
        </View>
      </Modal>

      {/* Delete Job Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationModal}>
            <Text style={styles.confirmationTitle}>Delete Job</Text>
            <Text style={styles.confirmationMessage}>
              Are you sure you want to delete "{jobToDelete?.title}"? This action cannot be undone and will remove all applications.
            </Text>
            <View style={styles.confirmationButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={confirmDeleteJob}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  jobsList: {
    padding: 16,
  },
  jobCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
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
    marginBottom: 8,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  jobStatus: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  jobStatusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4CAF50',
    textTransform: 'capitalize',
  },
  jobDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  jobStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingVertical: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jobCategory: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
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
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  applicantsList: {
    padding: 16,
  },
  applicantCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  acceptedCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4ECDC4',
  },
  rejectedCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  applicantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  applicantAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  applicantInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  applicantInfo: {
    flex: 1,
  },
  applicantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  applicantEmail: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  applicantRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 2,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  acceptedBadge: {
    backgroundColor: '#E8F5E8',
  },
  rejectedBadge: {
    backgroundColor: '#FFE8E8',
  },
  pendingBadge: {
    backgroundColor: '#FFF3E0',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  acceptedText: {
    color: '#4CAF50',
  },
  rejectedText: {
    color: '#FF6B6B',
  },
  pendingText: {
    color: '#FF9800',
  },
  skillsContainer: {
    marginBottom: 12,
  },
  skillsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillTag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 6,
    marginBottom: 4,
  },
  skillText: {
    fontSize: 12,
    color: '#666',
  },
  moreSkills: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    alignSelf: 'center',
  },
  messageContainer: {
    marginBottom: 12,
  },
  messageLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  decisionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  acceptButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  acceptButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  rejectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FFE0E0',
  },
  rejectButtonText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  chatButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  chatButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  chatButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyApplicantsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyApplicantsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyApplicantsSubtitle: {
    fontSize: 14,
    color: '#CCC',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  jobActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteJobButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#FFEBEE',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  confirmationModal: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    margin: 20,
    alignItems: 'center',
  },
  confirmationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  confirmationMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  confirmationButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  deleteButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#FF6B6B',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  deletingCard: {
    opacity: 0.3,
    transform: [{ scale: 0.95 }],
  },
});

export default MyJobsTab;
