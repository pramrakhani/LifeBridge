import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  ScrollView,
  Alert,
  SafeAreaView,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import TokenDisplay from '../components/TokenDisplay';
import AvailableJobsTab from './jobs/AvailableJobsTab';
import MyJobsTab from './jobs/MyJobsTab';
import AppliedJobsTab from './jobs/AppliedJobsTab';

const JobsScreen = ({ navigation }) => {
  const { addJob } = useApp();
  const [activeTab, setActiveTab] = useState('available');
  const [showPostJobModal, setShowPostJobModal] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    description: '',
    paymentType: 'paid',
    paymentAmount: '',
    location: '',
    category: 'Education',
    requirements: [],
  });
  const [newRequirement, setNewRequirement] = useState('');

  const categories = [
    'Education',
    'Design',
    'Creative',
    'Language',
    'Technology',
    'Other',
  ];

  const handlePostJob = async () => {
    if (!newJob.title.trim() || !newJob.description.trim()) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    try {
      await addJob(newJob);
      Alert.alert(
        'Job Posted!',
        'Your job has been posted successfully.',
        [{ text: 'OK' }]
      );
      
      setShowPostJobModal(false);
      setNewJob({
        title: '',
        description: '',
        paymentType: 'paid',
        paymentAmount: '',
        location: '',
        category: 'Education',
        requirements: [],
      });
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to post job. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setNewJob(prev => ({
        ...prev,
        requirements: [...prev.requirements, newRequirement.trim()]
      }));
      setNewRequirement('');
    }
  };

  const removeRequirement = (index) => {
    setNewJob(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index)
    }));
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'available':
        return <AvailableJobsTab navigation={navigation} />;
      case 'myjobs':
        return <MyJobsTab navigation={navigation} />;
      case 'applied':
        return <AppliedJobsTab navigation={navigation} />;
      default:
        return <AvailableJobsTab navigation={navigation} />;
    }
  };

  const tabs = [
    { id: 'available', label: 'Available', icon: 'briefcase' },
    { id: 'myjobs', label: 'My Jobs', icon: 'person' },
    { id: 'applied', label: 'Applied Jobs', icon: 'checkmark-circle' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Community Jobs</Text>
          <View style={styles.headerActions}>
            <TokenDisplay navigation={navigation} />
            <TouchableOpacity
              style={styles.postJobButton}
              onPress={() => setShowPostJobModal(true)}
            >
              <Ionicons name="add" size={20} color="white" />
              <Text style={styles.postJobButtonText}>Post Job</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScrollContent}
        >
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tabButton,
                activeTab === tab.id && styles.activeTabButton
              ]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Ionicons 
                name={tab.icon} 
                size={20} 
                color={activeTab === tab.id ? 'white' : '#666'} 
              />
              <Text style={[
                styles.tabText,
                activeTab === tab.id && styles.activeTabText
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tab Content */}
      <View style={styles.content}>
        {renderTabContent()}
      </View>

      {/* Post Job Modal */}
      <Modal
        visible={showPostJobModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPostJobModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Post a New Job</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowPostJobModal(false)}
            >
              <Ionicons name="close" size={24} color="#FF6B6B" />
            </TouchableOpacity>
          </View>

          <KeyboardAwareScrollView 
            style={styles.modalContent}
            showsVerticalScrollIndicator={false}
            enableOnAndroid={true}
            extraScrollHeight={20}
            keyboardShouldPersistTaps="handled"
          >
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
                value={newJob.paymentAmount}
                onChangeText={(text) => setNewJob({ ...newJob, paymentAmount: text })}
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
              <View style={styles.categoryContainer}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryButton,
                      newJob.category === category && styles.categoryButtonActive
                    ]}
                    onPress={() => setNewJob({ ...newJob, category })}
                  >
                    <Text style={[
                      styles.categoryText,
                      newJob.category === category && styles.categoryTextActive
                    ]}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Requirements</Text>
              <View style={styles.requirementsInputContainer}>
                <TextInput
                  style={styles.requirementsInput}
                  value={newRequirement}
                  onChangeText={setNewRequirement}
                  placeholder="Add a requirement"
                  placeholderTextColor="#999"
                />
                <TouchableOpacity
                  style={styles.addRequirementButton}
                  onPress={addRequirement}
                >
                  <Ionicons name="add" size={20} color="#FF6B6B" />
                </TouchableOpacity>
              </View>
              
              {newJob.requirements.length > 0 && (
                <View style={styles.requirementsList}>
                  {newJob.requirements.map((req, index) => (
                    <View key={index} style={styles.requirementItem}>
                      <Text style={styles.requirementText}>{req}</Text>
                      <TouchableOpacity
                        style={styles.removeRequirementButton}
                        onPress={() => removeRequirement(index)}
                      >
                        <Ionicons name="close" size={16} color="#FF6B6B" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <TouchableOpacity
              style={styles.postButton}
              onPress={handlePostJob}
            >
              <LinearGradient
                colors={['#FF6B6B', '#FF8E8E']}
                style={styles.postButtonGradient}
              >
                <Ionicons name="send" size={20} color="white" />
                <Text style={styles.postButtonText}>Post Job</Text>
              </LinearGradient>
            </TouchableOpacity>
          </KeyboardAwareScrollView>
        </KeyboardAvoidingView>
      </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingTop: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  postJobButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  postJobButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  tabContainer: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    zIndex: 1000,
  },
  tabScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 12,
    borderRadius: 25,
    backgroundColor: '#F8F9FA',
    minHeight: 44,
    minWidth: 100,
  },
  activeTabButton: {
    backgroundColor: '#FF6B6B',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginLeft: 6,
  },
  activeTabText: {
    color: 'white',
  },
  content: {
    flex: 1,
    paddingTop: 12,
  },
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
    flexWrap: 'wrap',
  },
  paymentTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 10,
    marginBottom: 10,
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
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 10,
    marginBottom: 10,
  },
  categoryButtonActive: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
  },
  categoryTextActive: {
    color: 'white',
  },
  requirementsInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  requirementsInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    marginRight: 10,
  },
  addRequirementButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  requirementsList: {
    marginTop: 10,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 6,
  },
  requirementText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  removeRequirementButton: {
    padding: 4,
  },
  postButton: {
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 20,
  },
  postButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  postButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default JobsScreen;