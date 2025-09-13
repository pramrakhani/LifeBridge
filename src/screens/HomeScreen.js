import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import TokenDisplay from '../components/TokenDisplay';

const HomeScreen = ({ navigation }) => {
  const { aiSuggestions } = useApp();
  const [showJobModal, setShowJobModal] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    description: '',
    paymentType: 'paid',
    amount: '',
    location: '',
    category: 'General',
    requirements: '',
  });

  const handleQuickAction = (action) => {
    switch (action) {
      case 'Find Skills':
        navigation.navigate('Skill Exchange');
        break;
      case 'Browse Jobs':
        navigation.navigate('Jobs');
        break;
      case 'Read Stories':
        navigation.navigate('Stories');
        break;
      case 'Share Skills':
        navigation.navigate('Profile');
        break;
      case 'Community Stats':
        navigation.navigate('Community Dashboard');
        break;
      case 'Post Job':
        setShowJobModal(true);
        break;
      default:
        Alert.alert('Quick Action', `You tapped: ${action}`);
    }
  };

  const handlePostJob = () => {
    if (!newJob.title || !newJob.description) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    Alert.alert('Success', 'Job posted successfully!');
    setShowJobModal(false);
    setNewJob({
      title: '',
      description: '',
      paymentType: 'paid',
      amount: '',
      location: '',
      category: 'General',
      requirements: '',
    });
  };

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#FF6B6B', '#FF8E8E', '#FFA8A8']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerText}>
            <Text style={styles.welcomeText}>Welcome to LifeBridge</Text>
            <Text style={styles.subtitle}>Connecting generations through skills, stories, and opportunities</Text>
          </View>
          <TokenDisplay navigation={navigation} />
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => handleQuickAction('Find Skills')}
          >
            <Ionicons name="people" size={30} color="#FF6B6B" />
            <Text style={styles.actionText}>Find Skills</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => handleQuickAction('Browse Jobs')}
          >
            <Ionicons name="briefcase" size={30} color="#FF6B6B" />
            <Text style={styles.actionText}>Browse Jobs</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => handleQuickAction('Read Stories')}
          >
            <Ionicons name="book" size={30} color="#FF6B6B" />
            <Text style={styles.actionText}>Read Stories</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => handleQuickAction('Share Skills')}
          >
            <Ionicons name="share" size={30} color="#FF6B6B" />
            <Text style={styles.actionText}>Share Skills</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionCard, styles.primaryActionCard]}
            onPress={() => handleQuickAction('Post Job')}
          >
            <Ionicons name="add-circle" size={30} color="white" />
            <Text style={[styles.actionText, styles.primaryActionText]}>Post a Job</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => handleQuickAction('Community Stats')}
          >
            <Ionicons name="stats-chart" size={30} color="#FF6B6B" />
            <Text style={styles.actionText}>Community Stats</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityCard}>
          <Text style={styles.activityText}>No recent activity yet</Text>
          <Text style={styles.activitySubtext}>Start exploring to see your activity here</Text>
        </View>
      </View>

      {/* Job Posting Modal */}
      <Modal
        visible={showJobModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Post a New Job</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowJobModal(false)}
            >
              <Ionicons name="close" size={24} color="#FF6B6B" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Job Title *</Text>
              <TextInput
                style={styles.textInput}
                value={newJob.title}
                onChangeText={(text) => setNewJob({ ...newJob, title: text })}
                placeholder="Enter job title"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description *</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={newJob.description}
                onChangeText={(text) => setNewJob({ ...newJob, description: text })}
                placeholder="Describe the job requirements and responsibilities"
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Payment Type</Text>
              <View style={styles.paymentTypeContainer}>
                {['paid', 'token', 'exchange'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.paymentTypeButton,
                      newJob.paymentType === type && styles.paymentTypeButtonActive
                    ]}
                    onPress={() => setNewJob({ ...newJob, paymentType: type })}
                  >
                    <Text style={[
                      styles.paymentTypeText,
                      newJob.paymentType === type && styles.paymentTypeTextActive
                    ]}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Amount</Text>
              <TextInput
                style={styles.textInput}
                value={newJob.amount}
                onChangeText={(text) => setNewJob({ ...newJob, amount: text })}
                placeholder="e.g., $25/hour, 50 tokens, Skill Exchange"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Location</Text>
              <TextInput
                style={styles.textInput}
                value={newJob.location}
                onChangeText={(text) => setNewJob({ ...newJob, location: text })}
                placeholder="e.g., Online, Local - Downtown"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Category</Text>
              <TextInput
                style={styles.textInput}
                value={newJob.category}
                onChangeText={(text) => setNewJob({ ...newJob, category: text })}
                placeholder="e.g., Education, Design, Creative"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Requirements (one per line)</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={newJob.requirements}
                onChangeText={(text) => setNewJob({ ...newJob, requirements: text })}
                placeholder="List job requirements, one per line"
                placeholderTextColor="#999"
                multiline
                numberOfLines={3}
              />
            </View>

            <TouchableOpacity
              style={styles.postButton}
              onPress={handlePostJob}
            >
              <Text style={styles.postButtonText}>Post Job</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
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
    paddingBottom: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  subtitle: {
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
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  actionCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    width: '48%',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  actionText: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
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
  activityText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  activitySubtext: {
    fontSize: 14,
    color: '#999',
  },
  primaryActionCard: {
    backgroundColor: '#FF6B6B',
  },
  primaryActionText: {
    color: 'white',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 5,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  paymentTypeContainer: {
    flexDirection: 'row',
  },
  paymentTypeButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 10,
  },
  paymentTypeButtonActive: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  paymentTypeText: {
    fontSize: 14,
    color: '#666',
  },
  paymentTypeTextActive: {
    color: 'white',
  },
  postButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  postButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default HomeScreen;
