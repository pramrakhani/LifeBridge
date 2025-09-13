import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useApp } from '../../context/AppContext';
import * as ImagePicker from 'expo-image-picker';

const ProfilesTab = ({ navigation }) => {
  const { users, createChat, addProfile } = useApp();
  const [showAddProfileModal, setShowAddProfileModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newProfile, setNewProfile] = useState({
    name: '',
    age: '',
    bio: '',
    price: '',
    experience: '',
    skills: [],
  });
  const [profileImage, setProfileImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Filter mentors (users with age >= 50 or isMentor flag)
  const mentors = users.filter(user => user.age >= 50 || user.isMentor);

  // Filter mentors based on search query
  const filteredMentors = mentors.filter(mentor =>
    mentor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mentor.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mentor.experience?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mentor.skillsToTeach?.some(skill => 
      skill.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const handleAddProfile = async () => {
    if (!newProfile.name.trim() || !newProfile.bio.trim()) {
      Alert.alert('Error', 'Please fill in name and bio fields.');
      return;
    }

    try {
      setIsLoading(true);
      const profileData = {
        ...newProfile,
        id: Date.now().toString(),
        avatar: profileImage,
        isMentor: true,
        createdAt: new Date().toISOString(),
      };

      await addProfile(profileData);
      
      Alert.alert('Success', 'Profile added successfully!');
      setShowAddProfileModal(false);
      setNewProfile({
        name: '',
        age: '',
        bio: '',
        price: '',
        experience: '',
        skills: [],
      });
      setProfileImage(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to add profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChatPress = async (mentor) => {
    try {
      const chat = await createChat([users.find(u => u.id === 'current_user').id, mentor.id]);
      if (chat) {
        navigation.navigate('Chat', { 
          otherUser: mentor,
          profileType: 'mentor'
        });
      } else {
        Alert.alert('Error', 'Failed to start chat. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to start chat. Please try again.');
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const renderProfileCard = ({ item: mentor }) => (
    <View style={styles.profileCard}>
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          {mentor.avatar ? (
            <Image source={{ uri: mentor.avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {mentor.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{mentor.name}</Text>
          <Text style={styles.profileAge}>Age: {mentor.age}</Text>
          <View style={styles.priceContainer}>
            <Ionicons name="cash" size={16} color="#FF6B6B" />
            <Text style={styles.priceText}>
              {mentor.price ? `$${mentor.price}/hour` : 'Free'}
            </Text>
          </View>
        </View>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.ratingText}>{mentor.rating || '4.8'}</Text>
        </View>
      </View>

      <Text style={styles.profileBio} numberOfLines={3}>
        {mentor.bio}
      </Text>

      {mentor.experience && (
        <View style={styles.experienceContainer}>
          <Text style={styles.experienceLabel}>Experience:</Text>
          <Text style={styles.experienceText}>{mentor.experience}</Text>
        </View>
      )}

      {mentor.skills && mentor.skills.length > 0 && (
        <View style={styles.skillsContainer}>
          <Text style={styles.skillsLabel}>Skills:</Text>
          <View style={styles.skillsList}>
            {mentor.skills.slice(0, 3).map((skill, index) => (
              <View key={index} style={styles.skillTag}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
            {mentor.skills.length > 3 && (
              <Text style={styles.moreSkills}>
                +{mentor.skills.length - 3} more
              </Text>
            )}
          </View>
        </View>
      )}

      <TouchableOpacity
        style={styles.chatButton}
        onPress={() => handleChatPress(mentor)}
      >
        <LinearGradient
          colors={['#4ECDC4', '#44A08D']}
          style={styles.chatButtonGradient}
        >
          <Ionicons name="chatbubble" size={16} color="white" />
          <Text style={styles.chatButtonText}>Start Chat</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="people-outline" size={64} color="#CCC" />
      <Text style={styles.emptyTitle}>No Mentors Available</Text>
      <Text style={styles.emptySubtitle}>
        Be the first to add a mentor profile and help others learn from your experience
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mentor Profiles</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddProfileModal(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.addButtonText}>Add Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search mentors..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredMentors}
        renderItem={renderProfileCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.profilesList}
        ListEmptyComponent={renderEmptyState}
      />

      {/* Add Profile Modal */}
      <Modal
        visible={showAddProfileModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddProfileModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Mentor Profile</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowAddProfileModal(false)}
            >
              <Ionicons name="close" size={24} color="#FF6B6B" />
            </TouchableOpacity>
          </View>

          <KeyboardAwareScrollView 
            style={styles.modalContent}
            enableOnAndroid={true}
            extraScrollHeight={20}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.imageContainer}>
              <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                {profileImage ? (
                  <Image source={{ uri: profileImage }} style={styles.previewImage} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Ionicons name="camera" size={32} color="#666" />
                    <Text style={styles.imageText}>Add Photo</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Name *</Text>
              <TextInput
                style={styles.textInput}
                value={newProfile.name}
                onChangeText={(text) => setNewProfile({ ...newProfile, name: text })}
                placeholder="Enter your name"
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Age *</Text>
              <TextInput
                style={styles.textInput}
                value={newProfile.age}
                onChangeText={(text) => setNewProfile({ ...newProfile, age: text })}
                placeholder="Enter your age"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Bio/Experience *</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={newProfile.bio}
                onChangeText={(text) => setNewProfile({ ...newProfile, bio: text })}
                placeholder="Tell us about your experience and what you can teach"
                placeholderTextColor="#999"
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Hourly Rate (Optional)</Text>
              <TextInput
                style={styles.textInput}
                value={newProfile.price}
                onChangeText={(text) => setNewProfile({ ...newProfile, price: text })}
                placeholder="e.g., 25 (leave empty for free)"
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Specific Experience</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={newProfile.experience}
                onChangeText={(text) => setNewProfile({ ...newProfile, experience: text })}
                placeholder="e.g., 20 years in software engineering, retired teacher"
                placeholderTextColor="#999"
                multiline
                numberOfLines={2}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, isLoading && styles.disabledButton]}
              onPress={handleAddProfile}
              disabled={isLoading}
            >
              <LinearGradient
                colors={isLoading ? ['#CCC', '#AAA'] : ['#FF6B6B', '#FF8E8E']}
                style={styles.submitButtonGradient}
              >
                <Text style={styles.submitButtonText}>
                  {isLoading ? 'Adding...' : 'Add Profile'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </KeyboardAwareScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  profilesList: {
    padding: 16,
  },
  profileCard: {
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
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#666',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  profileAge: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
    marginLeft: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  profileBio: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  experienceContainer: {
    marginBottom: 12,
  },
  experienceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  experienceText: {
    fontSize: 14,
    color: '#666',
  },
  skillsContainer: {
    marginBottom: 12,
  },
  skillsLabel: {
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
  chatButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  chatButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  chatButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 6,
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
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  imageButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
  },
  previewImage: {
    width: 100,
    height: 100,
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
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
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
  submitButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
});

export default ProfilesTab;
