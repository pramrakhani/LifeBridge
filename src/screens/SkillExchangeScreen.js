import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const SkillExchangeScreen = ({ navigation }) => {
  const { users, createChat } = useApp();
  const [selectedTab, setSelectedTab] = useState('suggested');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);

  useEffect(() => {
    filterUsers();
  }, [users, searchQuery]);

  const filterUsers = () => {
    if (!searchQuery.trim()) {
      setFilteredUsers(users.filter(user => user.id !== 'current_user'));
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = users.filter(user => 
        user.id !== 'current_user' && (
          user.name.toLowerCase().includes(query) ||
          user.bio.toLowerCase().includes(query) ||
          user.skillsToTeach.some(skill => skill.toLowerCase().includes(query)) ||
          user.skillsToLearn.some(skill => skill.toLowerCase().includes(query))
        )
      );
      setFilteredUsers(filtered);
    }
  };

  // Simple matching algorithm
  const getSuggestedConnections = () => {
    const currentUser = users.find(user => user.id === 'current_user');
    if (!currentUser) return [];

    return filteredUsers.filter(user => {
      const matchingTeachSkills = user.skillsToLearn.filter(skill =>
        currentUser.skillsToTeach.includes(skill)
      );
      const matchingLearnSkills = user.skillsToTeach.filter(skill =>
        currentUser.skillsToLearn.includes(skill)
      );
      return matchingTeachSkills.length > 0 || matchingLearnSkills.length > 0;
    }).slice(0, 3);
  };

  const handleConnect = async (user) => {
    try {
      // Create or find existing chat
      const chat = await createChat(['current_user', user.id]);
      if (chat) {
        navigation.navigate('Chat', {
          chatId: chat.id,
          otherUser: user,
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to start conversation');
    }
  };

  const renderUserCard = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <Text style={styles.avatar}>{item.avatar || '👤'}</Text>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userAge}>Age: {item.age}</Text>
        </View>
      </View>
      
      <Text style={styles.bio}>{item.bio}</Text>
      
      <View style={styles.skillsContainer}>
        <View style={styles.skillsSection}>
          <Text style={styles.skillsTitle}>Teaches:</Text>
          <View style={styles.skillsList}>
            {item.skillsToTeach.map((skill, index) => (
              <View key={index} style={styles.skillTag}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>
        
        <View style={styles.skillsSection}>
          <Text style={styles.skillsTitle}>Learning:</Text>
          <View style={styles.skillsList}>
            {item.skillsToLearn.map((skill, index) => (
              <View key={index} style={styles.skillTag}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.connectButton}
        onPress={() => handleConnect(item)}
      >
        <Ionicons name="chatbubble" size={20} color="white" />
        <Text style={styles.connectButtonText}>Chat</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, skills, or interests..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setSearchQuery('')}
          >
            <Ionicons name="close-circle" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'suggested' && styles.activeTab]}
          onPress={() => setSelectedTab('suggested')}
        >
          <Text style={[styles.tabText, selectedTab === 'suggested' && styles.activeTabText]}>
            Suggested
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'all' && styles.activeTab]}
          onPress={() => setSelectedTab('all')}
        >
          <Text style={[styles.tabText, selectedTab === 'all' && styles.activeTabText]}>
            All Users
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {selectedTab === 'suggested' ? (
          <View>
            <Text style={styles.sectionTitle}>Suggested Connections</Text>
            <Text style={styles.sectionSubtitle}>
              Based on your skills and interests
            </Text>
            <FlatList
              data={getSuggestedConnections()}
              renderItem={renderUserCard}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.usersList}
            />
          </View>
        ) : (
          <View>
            <Text style={styles.sectionTitle}>All Users</Text>
            <FlatList
              data={filteredUsers}
              renderItem={renderUserCard}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.usersList}
            />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    marginLeft: 10,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 20,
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
  usersList: {
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  userCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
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
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatar: {
    fontSize: 40,
    marginRight: 15,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  userAge: {
    fontSize: 14,
    color: '#666',
  },
  bio: {
    fontSize: 16,
    color: '#555',
    marginBottom: 15,
    lineHeight: 22,
  },
  skillsContainer: {
    marginBottom: 20,
  },
  skillsSection: {
    marginBottom: 10,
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
  connectButton: {
    backgroundColor: '#FF6B6B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  connectButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default SkillExchangeScreen;
