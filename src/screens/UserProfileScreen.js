import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const UserProfileScreen = ({ route, navigation }) => {
  const { user } = route.params;
  const { currentUser, createChat } = useApp();

  const handleStartChat = async () => {
    try {
      const chatId = await createChat([currentUser.id, user.id]);
      if (chatId) {
        navigation.navigate('Chat', { 
          chatId, 
          otherUser: user 
        });
      }
    } catch (error) {
      console.error('Error creating chat:', error);
    }
  };

  const renderSkillChip = (skill, index, key) => (
    <View key={key} style={styles.skillChip}>
      <Text style={styles.skillText}>{skill}</Text>
    </View>
  );

  const renderStatCard = (icon, value, label) => (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={24} color="#FF6B6B" />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient
        colors={['#FF6B6B', '#FF8E8E', '#FFA8A8']}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      {/* Profile Info */}
      <View style={styles.profileSection}>
        <View style={styles.profileImageContainer}>
          <Text style={styles.profileImageText}>
            {user.avatar || user.name.charAt(0)}
          </Text>
        </View>
        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userAge}>Age: {user.age}</Text>
        {user.location && (
          <Text style={styles.userLocation}>
            <Ionicons name="location" size={16} color="#666" /> {user.location}
          </Text>
        )}
        {user.tokens && (
          <View style={styles.tokenContainer}>
            <Ionicons name="logo-bitcoin" size={16} color="#FFD700" />
            <Text style={styles.tokenText}>{user.tokens} tokens</Text>
          </View>
        )}
      </View>

      {/* Bio */}
      {user.bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Me</Text>
          <Text style={styles.bioText}>{user.bio}</Text>
        </View>
      )}

      {/* Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Stats</Text>
        <View style={styles.statsGrid}>
          {user.stats?.connections && renderStatCard('people', user.stats.connections, 'Connections')}
          {user.stats?.storiesShared && renderStatCard('library', user.stats.storiesShared, 'Stories')}
          {user.stats?.jobsCompleted && renderStatCard('briefcase', user.stats.jobsCompleted, 'Jobs')}
          {user.stats?.skillsExchanged && renderStatCard('swap-horizontal', user.stats.skillsExchanged, 'Skills')}
        </View>
      </View>

      {/* Skills to Teach */}
      {user.skillsToTeach && user.skillsToTeach.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills I Can Teach</Text>
          <View style={styles.skillsContainer}>
            {user.skillsToTeach.map((skill, index) => renderSkillChip(skill, index, `teach-${index}`))}
          </View>
        </View>
      )}

      {/* Skills to Learn */}
      {user.skillsToLearn && user.skillsToLearn.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills I Want to Learn</Text>
          <View style={styles.skillsContainer}>
            {user.skillsToLearn.map((skill, index) => renderSkillChip(skill, index, `learn-${index}`))}
          </View>
        </View>
      )}

      {/* Join Date */}
      {user.joinDate && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Member Since</Text>
          <Text style={styles.joinDateText}>{user.joinDate}</Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionsSection}>
        <TouchableOpacity
          style={styles.chatButton}
          onPress={handleStartChat}
        >
          <LinearGradient
            colors={['#FF6B6B', '#FF8E8E']}
            style={styles.chatButtonGradient}
          >
            <Ionicons name="chatbubble" size={20} color="white" />
            <Text style={styles.chatButtonText}>Start Chat</Text>
          </LinearGradient>
        </TouchableOpacity>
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
  placeholder: {
    width: 34,
  },
  profileSection: {
    alignItems: 'center',
    backgroundColor: 'white',
    paddingVertical: 30,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  profileImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  profileImageText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  userAge: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  userLocation: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  tokenContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  tokenText: {
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '600',
    marginLeft: 5,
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
    marginBottom: 15,
  },
  bioText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillChip: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
  },
  skillText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  joinDateText: {
    fontSize: 16,
    color: '#666',
  },
  actionsSection: {
    padding: 20,
    paddingBottom: 30,
  },
  chatButton: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  chatButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  chatButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default UserProfileScreen;
