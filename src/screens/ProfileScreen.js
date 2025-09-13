import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { COMMON_SKILLS, getGlobalSkills } from '../data/dataService';

const ProfileScreen = ({ navigation }) => {
  const { currentUser, users, chats, addSkill, removeSkill, updateCurrentUser, addGlobalSkill } = useApp();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editedBio, setEditedBio] = useState('');
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [skillType, setSkillType] = useState('skillsToTeach');
  const [skillSearchQuery, setSkillSearchQuery] = useState('');
  const [filteredSkills, setFilteredSkills] = useState(COMMON_SKILLS);
  const [newSkillText, setNewSkillText] = useState('');
  const [showAddNewSkill, setShowAddNewSkill] = useState(false);
  const [availableSkills, setAvailableSkills] = useState(COMMON_SKILLS);

  useEffect(() => {
    if (currentUser) {
      setEditedBio(currentUser.bio || '');
    }
  }, [currentUser]);

  useEffect(() => {
    // Load global skills when component mounts
    const loadGlobalSkills = async () => {
      try {
        const globalSkills = await getGlobalSkills();
        setAvailableSkills(globalSkills);
        setFilteredSkills(globalSkills);
      } catch (error) {
        console.error('Error loading global skills:', error);
        setAvailableSkills(COMMON_SKILLS);
        setFilteredSkills(COMMON_SKILLS);
      }
    };
    loadGlobalSkills();
  }, []);

  useEffect(() => {
    if (skillSearchQuery.trim()) {
      const query = skillSearchQuery.toLowerCase();
      const filtered = availableSkills.filter(skill =>
        skill.toLowerCase().includes(query)
      );
      setFilteredSkills(filtered);
    } else {
      setFilteredSkills(availableSkills);
    }
  }, [skillSearchQuery, availableSkills]);

  const handleEditProfile = () => {
    setIsEditing(true);
  };

  const handleSaveProfile = async () => {
    try {
      await updateCurrentUser({ bio: editedBio });
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleAddSkill = (skill) => {
    addSkill(skill, skillType);
    setShowSkillModal(false);
    setSkillSearchQuery('');
    setNewSkillText('');
    setShowAddNewSkill(false);
  };

  const handleAddNewSkill = async () => {
    if (!newSkillText.trim()) {
      Alert.alert('Error', 'Please enter a skill name');
      return;
    }

    const trimmedSkill = newSkillText.trim();
    
    // Check if skill already exists (case insensitive)
    const skillExists = availableSkills.some(skill => 
      skill.toLowerCase() === trimmedSkill.toLowerCase()
    );
    
    if (skillExists) {
      Alert.alert('Error', 'This skill already exists in the list');
      return;
    }

    try {
      // Add to global skills list
      const success = await addGlobalSkill(trimmedSkill);
      
      if (success) {
        // Update local state
        const updatedSkills = [...availableSkills, trimmedSkill];
        setAvailableSkills(updatedSkills);
        setFilteredSkills(updatedSkills);
        
        // Add to user's profile
        addSkill(trimmedSkill, skillType);
        
        // Reset form
        setNewSkillText('');
        setShowAddNewSkill(false);
        setShowSkillModal(false);
        setSkillSearchQuery('');
        
        Alert.alert('Success', `"${trimmedSkill}" has been added to your ${skillType === 'skillsToTeach' ? 'teaching' : 'learning'} skills!`);
      } else {
        Alert.alert('Error', 'Failed to add skill. Please try again.');
      }
    } catch (error) {
      console.error('Error adding new skill:', error);
      Alert.alert('Error', 'Failed to add skill. Please try again.');
    }
  };

  const handleRemoveSkill = (skill) => {
    removeSkill(skill, skillType);
  };

  const openSkillModal = (type) => {
    setSkillType(type);
    setShowSkillModal(true);
    setNewSkillText('');
    setShowAddNewSkill(false);
    setSkillSearchQuery('');
  };

  const handleChatPress = (chat) => {
    const otherUser = users.find(user => 
      chat.participants.includes(user.id) && user.id !== 'current_user'
    );
    if (otherUser) {
      navigation.navigate('Chat', {
        chatId: chat.id,
        otherUser: otherUser,
      });
    }
  };


  const renderSkillTag = (skill, isTeaching = false, key) => (
    <View key={key} style={[styles.skillTag, isTeaching ? styles.teachingSkill : styles.learningSkill]}>
      <Text style={[styles.skillText, isTeaching ? styles.teachingSkillText : styles.learningSkillText]}>
        {skill}
      </Text>
      <TouchableOpacity
        style={styles.removeSkillButton}
        onPress={() => handleRemoveSkill(skill)}
      >
        <Ionicons name="close" size={16} color={isTeaching ? '#4CAF50' : '#2196F3'} />
      </TouchableOpacity>
    </View>
  );

  const renderChatItem = ({ item }) => {
    const otherUser = users.find(user => 
      item.participants.includes(user.id) && user.id !== 'current_user'
    );
    
    return (
      <TouchableOpacity
        style={styles.chatItem}
        onPress={() => handleChatPress(item)}
      >
        <View style={styles.chatAvatar}>
          <Text style={styles.chatAvatarText}>{otherUser?.avatar || '👤'}</Text>
        </View>
        <View style={styles.chatContent}>
          <View style={styles.chatHeader}>
            <Text style={styles.chatName}>{otherUser?.name || 'Unknown User'}</Text>
            <Text style={styles.chatTimestamp}>
              {new Date(item.timestamp).toLocaleDateString()}
            </Text>
          </View>
          <Text style={styles.chatMessage} numberOfLines={1}>
            {item.lastMessage}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'profile' && styles.activeTab]}
          onPress={() => setActiveTab('profile')}
        >
          <Text style={[styles.tabText, activeTab === 'profile' && styles.activeTabText]}>
            Profile
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'chats' && styles.activeTab]}
          onPress={() => setActiveTab('chats')}
        >
          <Text style={[styles.tabText, activeTab === 'chats' && styles.activeTabText]}>
            Chats
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAwareScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === 'profile' ? (
          <View>
            <LinearGradient
              colors={['#FF6B6B', '#FF8E8E', '#FFA8A8']}
              style={styles.profileHeader}
            >
              <View style={styles.avatarContainer}>
                <Text style={styles.avatar}>👤</Text>
              </View>
              <Text style={styles.userName}>{currentUser?.name || 'Loading...'}</Text>
              <Text style={styles.userAge}>Age: {currentUser?.age || 'N/A'}</Text>
              <Text style={styles.userLocation}>{currentUser?.location || 'N/A'}</Text>
            </LinearGradient>

            <View style={styles.profileContent}>
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>About Me</Text>
                  <TouchableOpacity onPress={handleEditProfile}>
                    <Ionicons name="create-outline" size={20} color="#FF6B6B" />
                  </TouchableOpacity>
                </View>
                {isEditing ? (
                  <View>
                    <TextInput
                      style={styles.bioInput}
                      value={editedBio}
                      onChangeText={setEditedBio}
                      multiline
                      numberOfLines={4}
                    />
                    <View style={styles.editActions}>
                      <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => setIsEditing(false)}
                      >
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.saveButton}
                        onPress={handleSaveProfile}
                      >
                        <Text style={styles.saveButtonText}>Save</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <Text style={styles.bioText}>{currentUser?.bio || 'No bio yet'}</Text>
                )}
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Skills I Teach</Text>
                  <TouchableOpacity onPress={() => openSkillModal('skillsToTeach')}>
                    <Ionicons name="add-circle-outline" size={20} color="#FF6B6B" />
                  </TouchableOpacity>
                </View>
                <View style={styles.skillsContainer}>
                  {(currentUser?.skillsToTeach || []).map((skill, index) => renderSkillTag(skill, true, `teach-${index}`))}
                </View>
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Skills I'm Learning</Text>
                  <TouchableOpacity onPress={() => openSkillModal('skillsToLearn')}>
                    <Ionicons name="add-circle-outline" size={20} color="#FF6B6B" />
                  </TouchableOpacity>
                </View>
                <View style={styles.skillsContainer}>
                  {(currentUser?.skillsToLearn || []).map((skill, index) => renderSkillTag(skill, false, `learn-${index}`))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>My Stats</Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{currentUser?.stats?.connections || 0}</Text>
                    <Text style={styles.statLabel}>Connections</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{currentUser?.stats?.storiesShared || 0}</Text>
                    <Text style={styles.statLabel}>Stories Shared</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{currentUser?.stats?.jobsCompleted || 0}</Text>
                    <Text style={styles.statLabel}>Jobs Completed</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{currentUser?.stats?.skillsExchanged || 0}</Text>
                    <Text style={styles.statLabel}>Skills Exchanged</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        ) : (
          <View>
            <Text style={styles.sectionTitle}>Your Conversations</Text>
            <FlatList
              data={chats}
              renderItem={renderChatItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>
        )}
      </KeyboardAwareScrollView>

      {/* Skill Selection Modal */}
      <Modal
        visible={showSkillModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              Add {skillType === 'skillsToTeach' ? 'Teaching' : 'Learning'} Skill
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowSkillModal(false)}
            >
              <Ionicons name="close" size={24} color="#FF6B6B" />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search skills..."
              value={skillSearchQuery}
              onChangeText={setSkillSearchQuery}
              placeholderTextColor="#999"
            />
          </View>

          {/* Add New Skill Section */}
          <View style={styles.addNewSkillContainer}>
            {!showAddNewSkill ? (
              <TouchableOpacity
                style={styles.addNewSkillButton}
                onPress={() => setShowAddNewSkill(true)}
              >
                <Ionicons name="add-circle" size={20} color="#FF6B6B" />
                <Text style={styles.addNewSkillText}>Add New Skill</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.addNewSkillForm}>
                <TextInput
                  style={styles.newSkillInput}
                  placeholder="Enter new skill name..."
                  value={newSkillText}
                  onChangeText={setNewSkillText}
                  placeholderTextColor="#999"
                  autoFocus
                />
                <View style={styles.addNewSkillActions}>
                  <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => {
                      setShowAddNewSkill(false);
                      setNewSkillText('');
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={handleAddNewSkill}
                  >
                    <Text style={styles.addButtonText}>Add</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          <FlatList
            data={filteredSkills}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.skillItem}
                onPress={() => handleAddSkill(item)}
              >
                <Text style={styles.skillItemText}>{item}</Text>
                <Ionicons name="add" size={20} color="#FF6B6B" />
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item}
            style={styles.skillsList}
          />
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#FF6B6B',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: 'white',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  profileHeader: {
    padding: 30,
    alignItems: 'center',
    borderRadius: 15,
    marginBottom: 20,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatar: {
    fontSize: 40,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  userAge: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    marginBottom: 5,
  },
  userLocation: {
    fontSize: 14,
    color: 'white',
    opacity: 0.8,
  },
  profileContent: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  section: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  bioText: {
    fontSize: 16,
    color: '#555',
    lineHeight: 22,
  },
  bioInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    textAlignVertical: 'top',
    marginBottom: 15,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 10,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
  },
  saveButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  saveButtonText: {
    fontSize: 16,
    color: 'white',
    fontWeight: '600',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
  },
  removeSkillButton: {
    marginLeft: 8,
    padding: 2,
  },
  teachingSkill: {
    backgroundColor: '#E8F5E8',
  },
  learningSkill: {
    backgroundColor: '#E3F2FD',
  },
  skillText: {
    fontSize: 12,
    fontWeight: '500',
  },
  teachingSkillText: {
    color: '#4CAF50',
  },
  learningSkillText: {
    color: '#2196F3',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  chatAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  chatAvatarText: {
    fontSize: 20,
  },
  chatContent: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  chatName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  chatTimestamp: {
    fontSize: 12,
    color: '#666',
  },
  chatMessage: {
    fontSize: 14,
    color: '#666',
  },
  unreadBadge: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    marginHorizontal: 20,
    marginVertical: 15,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  skillsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  skillItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  skillItemText: {
    fontSize: 16,
    color: '#333',
  },
  addNewSkillContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  addNewSkillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  addNewSkillText: {
    fontSize: 16,
    color: '#FF6B6B',
    fontWeight: '600',
    marginLeft: 8,
  },
  addNewSkillForm: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  newSkillInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
    backgroundColor: 'white',
    marginBottom: 12,
  },
  addNewSkillActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#FF6B6B',
  },
  addButtonText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },
});

export default ProfileScreen;
