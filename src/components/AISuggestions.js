import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { useNavigation } from '@react-navigation/native';

const AISuggestions = () => {
  const { 
    aiSuggestions, 
    refreshAISuggestions, 
    users, 
    jobs, 
    currentUser, 
    createChat, 
    applyToJob, 
    addNotification 
  } = useApp();
  const navigation = useNavigation();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [currentSuggestionIndex, setCurrentSuggestionIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Show suggestions every 30 seconds for demo
    const interval = setInterval(() => {
      if (aiSuggestions.length > 0) {
        setShowSuggestions(true);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [aiSuggestions]);

  const handleSuggestionAction = async (suggestion) => {
    setIsLoading(true);
    
    try {
      switch (suggestion.type) {
        case 'teach_opportunity':
        case 'learn_opportunity':
          await handleSkillExchangeAction(suggestion);
          break;
        case 'job_opportunity':
          await handleJobAction(suggestion);
          break;
        default:
          Alert.alert('Suggestion', suggestion.description);
      }
    } catch (error) {
      console.error('Error handling suggestion action:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
      setShowSuggestions(false);
    }
  };

  const handleSkillExchangeAction = async (suggestion) => {
    try {
      // Find the suggested user
      const suggestedUser = users.find(user => user.id === suggestion.userId);
      if (!suggestedUser) {
        Alert.alert('Error', 'User not found.');
        return;
      }

      // Create or find existing chat
      const chat = await createChat([currentUser.id, suggestion.userId]);
      if (chat) {
        // Navigate to chat screen
        navigation.navigate('Chat', { 
          otherUser: suggestedUser,
          suggestionType: suggestion.type,
          skills: suggestion.skills
        });
        
        Alert.alert(
          'Success!', 
          `Chat opened with ${suggestedUser.name}. You can now start your ${suggestion.type === 'teach_opportunity' ? 'teaching' : 'learning'} conversation!`
        );
      } else {
        Alert.alert('Error', 'Failed to create chat. Please try again.');
      }
    } catch (error) {
      console.error('Error in skill exchange action:', error);
      Alert.alert('Error', 'Failed to connect. Please try again.');
    }
  };

  const handleJobAction = async (suggestion) => {
    try {
      // Find the job
      const job = jobs.find(j => j.id === suggestion.jobId);
      if (!job) {
        Alert.alert('Error', 'Job not found.');
        return;
      }

      // Show apply/dismiss options
      Alert.alert(
        'Job Application',
        `Would you like to apply for "${job.title}"?`,
        [
          { 
            text: 'Dismiss', 
            style: 'cancel',
            onPress: () => {
              setShowSuggestions(false);
            }
          },
          { 
            text: 'Apply', 
            onPress: async () => {
              await applyToJobSuggestion(job);
            }
          },
        ]
      );
    } catch (error) {
      console.error('Error in job action:', error);
      Alert.alert('Error', 'Failed to process job application. Please try again.');
    }
  };

  const applyToJobSuggestion = async (job) => {
    try {
      setIsLoading(true);
      
      // Apply to the job
      const success = await applyToJob(job.id);
      
      if (success) {
        // Notify the job poster
        const jobPoster = users.find(user => user.id === job.posterId);
        if (jobPoster) {
          await addNotification({
            id: Date.now().toString(),
            type: 'new_job_application',
            title: 'New Job Application',
            message: `${currentUser.name} has applied to your job "${job.title}".`,
            data: {
              jobId: job.id,
              applicantId: currentUser.id,
              applicantName: currentUser.name,
            },
            timestamp: new Date().toISOString(),
            read: false,
            userId: job.posterId,
          });
        }

        Alert.alert(
          'Application Submitted!',
          `Your application for "${job.title}" has been submitted successfully. The job poster will be notified.`,
          [
            { 
              text: 'OK',
              onPress: () => {
                // Navigate to Applied Jobs tab
                navigation.navigate('Main', { screen: 'Jobs' });
                // You could also navigate to a specific tab if needed
              }
            }
          ]
        );
      } else {
        Alert.alert(
          'Application Failed',
          'You have already applied to this job.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error applying to job:', error);
      Alert.alert('Error', 'Failed to submit application. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDismiss = () => {
    setShowSuggestions(false);
    setCurrentSuggestionIndex(0);
  };

  const handleNext = () => {
    if (currentSuggestionIndex < aiSuggestions.length - 1) {
      setCurrentSuggestionIndex(currentSuggestionIndex + 1);
    } else {
      setShowSuggestions(false);
      setCurrentSuggestionIndex(0);
    }
  };

  const getSuggestionIcon = (type) => {
    switch (type) {
      case 'teach_opportunity': return 'school';
      case 'learn_opportunity': return 'book';
      case 'job_opportunity': return 'briefcase';
      default: return 'bulb';
    }
  };

  const getSuggestionColor = (priority) => {
    switch (priority) {
      case 'high': return '#FF6B6B';
      case 'medium': return '#FFA500';
      case 'low': return '#4CAF50';
      default: return '#666';
    }
  };

  const getActionButtonText = (type) => {
    switch (type) {
      case 'teach_opportunity': return 'Start Teaching';
      case 'learn_opportunity': return 'Start Learning';
      case 'job_opportunity': return 'Apply Now';
      default: return 'Take Action';
    }
  };

  if (!showSuggestions || aiSuggestions.length === 0) {
    return null;
  }

  const currentSuggestion = aiSuggestions[currentSuggestionIndex];

  return (
    <Modal
      visible={showSuggestions}
      transparent
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.suggestionCard}>
          <LinearGradient
            colors={[getSuggestionColor(currentSuggestion.priority), '#FF8E8E']}
            style={styles.gradientHeader}
          >
            <View style={styles.headerContent}>
              <Ionicons 
                name={getSuggestionIcon(currentSuggestion.type)} 
                size={24} 
                color="white" 
              />
              <Text style={styles.headerTitle}>AI Suggestion</Text>
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleDismiss}
            >
              <Ionicons name="close" size={20} color="white" />
            </TouchableOpacity>
          </LinearGradient>

          <View style={styles.content}>
            <Text style={styles.suggestionTitle}>{currentSuggestion.title}</Text>
            <Text style={styles.suggestionDescription}>
              {currentSuggestion.description}
            </Text>

            {currentSuggestion.skills && (
              <View style={styles.skillsContainer}>
                <Text style={styles.skillsTitle}>Skills:</Text>
                <View style={styles.skillsList}>
                  {currentSuggestion.skills.map((skill, index) => (
                    <View key={index} style={styles.skillTag}>
                      <Text style={styles.skillText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, isLoading && styles.disabledButton]}
                onPress={() => handleSuggestionAction(currentSuggestion)}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.actionButtonText}>
                    {getActionButtonText(currentSuggestion.type)}
                  </Text>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.dismissButton, isLoading && styles.disabledButton]}
                onPress={handleDismiss}
                disabled={isLoading}
              >
                <Text style={styles.dismissButtonText}>Dismiss</Text>
              </TouchableOpacity>
            </View>

            {aiSuggestions.length > 1 && (
              <View style={styles.pagination}>
                <Text style={styles.paginationText}>
                  {currentSuggestionIndex + 1} of {aiSuggestions.length}
                </Text>
                <TouchableOpacity
                  style={styles.nextButton}
                  onPress={handleNext}
                >
                  <Ionicons name="chevron-forward" size={20} color="#FF6B6B" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  suggestionCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  gradientHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 10,
  },
  closeButton: {
    padding: 5,
  },
  content: {
    padding: 20,
  },
  suggestionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  suggestionDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
    marginBottom: 15,
  },
  skillsContainer: {
    marginBottom: 20,
  },
  skillsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillTag: {
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
  },
  skillText: {
    fontSize: 12,
    color: '#FF6B6B',
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  actionButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 1,
    marginRight: 10,
  },
  disabledButton: {
    backgroundColor: '#CCC',
    opacity: 0.6,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  dismissButton: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flex: 1,
  },
  dismissButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paginationText: {
    fontSize: 14,
    color: '#666',
  },
  nextButton: {
    padding: 5,
  },
});

export default AISuggestions;
