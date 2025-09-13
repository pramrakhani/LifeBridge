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
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useApp } from '../../context/AppContext';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';

const WisdomStoriesTab = ({ navigation }) => {
  const { stories, users, addStory, deleteStory, currentUser } = useApp();
  const [showPostStoryModal, setShowPostStoryModal] = useState(false);
  const [expandedStories, setExpandedStories] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [showYourStories, setShowYourStories] = useState(false);
  const [savedStories, setSavedStories] = useState(new Set(['12', '13'])); // Demo saved stories
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [storyToDelete, setStoryToDelete] = useState(null);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [storyAnalytics, setStoryAnalytics] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStory, setEditingStory] = useState(null);
  const [deletingStories, setDeletingStories] = useState(new Set());
  const [newStory, setNewStory] = useState({
    title: '',
    content: '',
    category: 'Life Experience',
    media: [],
  });
  const [isLoading, setIsLoading] = useState(false);

  const categories = [
    'Life Experience',
    'Wisdom',
    'Career',
    'Family',
    'Health',
    'Travel',
    'Other',
  ];

  // Filter stories based on search, saved filter, and your stories filter
  const filteredStories = stories.filter(story => {
    const matchesSearch = story.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         story.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         story.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         story.author.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSavedFilter = !showSavedOnly || savedStories.has(story.id);
    const matchesYourStoriesFilter = !showYourStories || story.authorId === currentUser?.id;
    const isNotDeleting = !deletingStories.has(story.id);
    
    return matchesSearch && matchesSavedFilter && matchesYourStoriesFilter && isNotDeleting;
  });

  const toggleSaveStory = (storyId) => {
    const newSavedStories = new Set(savedStories);
    if (newSavedStories.has(storyId)) {
      newSavedStories.delete(storyId);
    } else {
      newSavedStories.add(storyId);
    }
    setSavedStories(newSavedStories);
  };

  const handleEditStory = (story) => {
    setEditingStory(story);
    setNewStory({
      title: story.title,
      content: story.content,
      category: story.category,
      media: story.media || [],
    });
    setShowEditModal(true);
  };

  const handleDeleteStory = (story) => {
    setStoryToDelete(story);
    setShowDeleteModal(true);
  };

  const confirmDeleteStory = async () => {
    if (storyToDelete) {
      try {
        // Add to deleting set for animation
        setDeletingStories(prev => new Set([...prev, storyToDelete.id]));
        
        // Wait for animation
        setTimeout(async () => {
          const success = await deleteStory(storyToDelete.id);
          if (success) {
            Alert.alert('Success', 'Story deleted successfully');
            // Remove from deleting set
            setDeletingStories(prev => {
              const newSet = new Set(prev);
              newSet.delete(storyToDelete.id);
              return newSet;
            });
          } else {
            Alert.alert('Error', 'Failed to delete story');
            // Remove from deleting set on error
            setDeletingStories(prev => {
              const newSet = new Set(prev);
              newSet.delete(storyToDelete.id);
              return newSet;
            });
          }
        }, 300); // Animation duration
        
        setShowDeleteModal(false);
        setStoryToDelete(null);
      } catch (error) {
        Alert.alert('Error', 'Failed to delete story');
        // Remove from deleting set on error
        setDeletingStories(prev => {
          const newSet = new Set(prev);
          newSet.delete(storyToDelete.id);
          return newSet;
        });
      }
    }
  };

  const handleViewAnalytics = (story) => {
    setStoryAnalytics(story);
    setShowAnalyticsModal(true);
  };

  const handleLikeStory = (storyId) => {
    // In a real app, you would update the story's like count
    Alert.alert('Liked', 'Story liked successfully');
  };

  const handleCommentStory = (storyId) => {
    // In a real app, you would open a comment modal or navigate to comments
    Alert.alert('Comment', 'Comment functionality would open here');
  };

  const toggleStoryExpansion = (storyId) => {
    const newExpanded = new Set(expandedStories);
    if (newExpanded.has(storyId)) {
      newExpanded.delete(storyId);
    } else {
      newExpanded.add(storyId);
    }
    setExpandedStories(newExpanded);
  };

  const handlePostStory = async () => {
    if (!newStory.title.trim() || !newStory.content.trim()) {
      Alert.alert('Error', 'Please fill in title and content fields.');
      return;
    }

    try {
      setIsLoading(true);
      const storyData = {
        ...newStory,
        id: Date.now().toString(),
        authorId: 'current_user',
        authorName: users.find(u => u.id === 'current_user')?.name || 'Anonymous',
        likes: 0,
        comments: [],
        createdAt: new Date().toISOString(),
      };

      await addStory(storyData);
      
      Alert.alert('Success', 'Story posted successfully!');
      setShowPostStoryModal(false);
      setNewStory({
        title: '',
        content: '',
        category: 'Life Experience',
        media: [],
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to post story. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setNewStory(prev => ({
        ...prev,
        media: [...prev.media, { type: 'image', uri: result.assets[0].uri }]
      }));
    }
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['audio/*', 'video/*'],
    });

    if (!result.canceled) {
      setNewStory(prev => ({
        ...prev,
        media: [...prev.media, { type: 'document', uri: result.assets[0].uri, name: result.assets[0].name }]
      }));
    }
  };

  const removeMedia = (index) => {
    setNewStory(prev => ({
      ...prev,
      media: prev.media.filter((_, i) => i !== index)
    }));
  };

  const renderMediaItem = (media, index) => {
    if (media.type === 'image') {
      return (
        <View key={index} style={styles.mediaItem}>
          <Image source={{ uri: media.uri }} style={styles.mediaImage} />
          <TouchableOpacity
            style={styles.removeMediaButton}
            onPress={() => removeMedia(index)}
          >
            <Ionicons name="close-circle" size={20} color="#FF6B6B" />
          </TouchableOpacity>
        </View>
      );
    } else {
      return (
        <View key={index} style={styles.mediaItem}>
          <View style={styles.documentItem}>
            <Ionicons name="document" size={24} color="#666" />
            <Text style={styles.documentName} numberOfLines={1}>
              {media.name}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.removeMediaButton}
            onPress={() => removeMedia(index)}
          >
            <Ionicons name="close-circle" size={20} color="#FF6B6B" />
          </TouchableOpacity>
        </View>
      );
    }
  };

  const renderYourStoryCard = ({ item: story }) => {
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    };

    const isDeleting = deletingStories.has(story.id);

    return (
      <View style={[
        styles.yourStoryCard,
        isDeleting && styles.deletingCard
      ]}>
        <View style={styles.yourStoryHeader}>
          <View style={styles.yourStoryTitleContainer}>
            <Text style={styles.yourStoryTitle}>{story.title}</Text>
            <View style={styles.yourStoryCategory}>
              <Text style={styles.yourStoryCategoryText}>{story.category}</Text>
            </View>
          </View>
          <Text style={styles.yourStoryDate}>{formatDate(story.createdAt)}</Text>
        </View>

        <Text style={styles.yourStoryContent} numberOfLines={3}>
          {story.content}
        </Text>

        <View style={styles.yourStoryStats}>
          <View style={styles.yourStoryStatItem}>
            <Ionicons name="heart" size={16} color="#FF6B6B" />
            <Text style={styles.yourStoryStatText}>{story.likes || 0}</Text>
          </View>
          <View style={styles.yourStoryStatItem}>
            <Ionicons name="chatbubble" size={16} color="#4ECDC4" />
            <Text style={styles.yourStoryStatText}>{story.comments || 0}</Text>
          </View>
          <View style={styles.yourStoryStatItem}>
            <Ionicons name="bookmark" size={16} color="#FFA500" />
            <Text style={styles.yourStoryStatText}>{story.saves || 0}</Text>
          </View>
          <View style={styles.yourStoryStatItem}>
            <Ionicons name="eye" size={16} color="#666" />
            <Text style={styles.yourStoryStatText}>{story.views || 0}</Text>
          </View>
        </View>

        <View style={styles.yourStoryActions}>
          <TouchableOpacity 
            style={styles.yourStoryEditButton}
            onPress={() => handleEditStory(story)}
          >
            <Ionicons name="create" size={16} color="#FF6B6B" />
            <Text style={styles.yourStoryEditButtonText}>Edit</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.yourStoryAnalyticsButton}
            onPress={() => handleViewAnalytics(story)}
          >
            <Ionicons name="analytics" size={16} color="#4ECDC4" />
            <Text style={styles.yourStoryAnalyticsButtonText}>Analytics</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.yourStoryDeleteButton}
            onPress={() => handleDeleteStory(story)}
          >
            <Ionicons name="trash" size={16} color="#FF6B6B" />
            <Text style={styles.yourStoryDeleteButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderStoryCard = ({ item: story }) => {
    const isExpanded = expandedStories.has(story.id);
    const author = users.find(u => u.id === story.authorId);
    const previewLength = 150;
    const shouldTruncate = story.content.length > previewLength;

    // Use different card style for "Your Stories"
    if (showYourStories) {
      return renderYourStoryCard({ item: story });
    }

    return (
      <View style={styles.storyCard}>
        <View style={styles.storyHeader}>
          <View style={styles.authorInfo}>
            <View style={styles.authorAvatar}>
              <Text style={styles.authorInitial}>
                {author?.name?.charAt(0)?.toUpperCase() || '?'}
              </Text>
            </View>
            <View style={styles.authorDetails}>
              <Text style={styles.authorName}>{author?.name || 'Anonymous'}</Text>
              <Text style={styles.storyDate}>
                {new Date(story.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <View style={styles.storyHeaderRight}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{story.category}</Text>
            </View>
            {story.authorId === currentUser?.id && (
              <TouchableOpacity style={styles.storyMenuButton}>
                <Ionicons name="ellipsis-horizontal" size={20} color="#666" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <Text style={styles.storyTitle}>{story.title}</Text>
        
        <Text style={styles.storyContent}>
          {isExpanded ? story.content : story.content.substring(0, previewLength)}
          {shouldTruncate && !isExpanded && '...'}
        </Text>

        {shouldTruncate && (
          <TouchableOpacity
            style={styles.expandButton}
            onPress={() => toggleStoryExpansion(story.id)}
          >
            <Text style={styles.expandButtonText}>
              {isExpanded ? 'Show Less' : 'Read More'}
            </Text>
            <Ionicons 
              name={isExpanded ? 'chevron-up' : 'chevron-down'} 
              size={16} 
              color="#FF6B6B" 
            />
          </TouchableOpacity>
        )}

        {story.media && story.media.length > 0 && (
          <View style={styles.mediaContainer}>
            <Text style={styles.mediaTitle}>Attachments:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {story.media.map((media, index) => (
                <View key={index} style={styles.mediaItem}>
                  {media.type === 'image' ? (
                    <Image source={{ uri: media.uri }} style={styles.mediaImage} />
                  ) : (
                    <View style={styles.documentItem}>
                      <Ionicons name="document" size={24} color="#666" />
                      <Text style={styles.documentName} numberOfLines={1}>
                        {media.name}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.storyFooter}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleLikeStory(story.id)}
          >
            <Ionicons name="heart-outline" size={20} color="#FF6B6B" />
            <Text style={styles.actionText}>{story.likes || 0}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleCommentStory(story.id)}
          >
            <Ionicons name="chatbubble-outline" size={20} color="#666" />
            <Text style={styles.actionText}>{story.comments?.length || 0}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => toggleSaveStory(story.id)}
          >
            <Ionicons 
              name={savedStories.has(story.id) ? "bookmark" : "bookmark-outline"} 
              size={20} 
              color={savedStories.has(story.id) ? "#FF6B6B" : "#666"} 
            />
            <Text style={[styles.actionText, savedStories.has(story.id) && styles.savedText]}>
              {savedStories.has(story.id) ? 'Saved' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="library-outline" size={64} color="#CCC" />
      <Text style={styles.emptyTitle}>No Stories Yet</Text>
      <Text style={styles.emptySubtitle}>
        Share your wisdom and experiences with the community
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wisdom Stories</Text>
        <TouchableOpacity
          style={styles.postButton}
          onPress={() => setShowPostStoryModal(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.postButtonText}>Post Story</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search stories..."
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

      {/* Filter Toggles */}
      <View style={styles.filterContainer}>
        <View style={styles.filterButtons}>
          <TouchableOpacity
            style={[styles.filterButton, showSavedOnly && !showYourStories && styles.activeFilterButton]}
            onPress={() => {
              setShowSavedOnly(!showSavedOnly);
              setShowYourStories(false);
            }}
          >
            <Ionicons 
              name={showSavedOnly ? "bookmark" : "bookmark-outline"} 
              size={16} 
              color={showSavedOnly && !showYourStories ? "white" : "#666"} 
            />
            <Text style={[styles.filterButtonText, showSavedOnly && !showYourStories && styles.activeFilterButtonText]}>
              Saved Stories
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.filterButton, showYourStories && !showSavedOnly && styles.activeFilterButton]}
            onPress={() => {
              setShowYourStories(!showYourStories);
              setShowSavedOnly(false);
            }}
          >
            <Ionicons 
              name={showYourStories ? "person" : "person-outline"} 
              size={16} 
              color={showYourStories && !showSavedOnly ? "white" : "#666"} 
            />
            <Text style={[styles.filterButtonText, showYourStories && !showSavedOnly && styles.activeFilterButtonText]}>
              Your Stories
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filteredStories}
        renderItem={renderStoryCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.storiesList}
        ListEmptyComponent={renderEmptyState}
      />

      {/* Post Story Modal */}
      <Modal
        visible={showPostStoryModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPostStoryModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Post a Story</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowPostStoryModal(false)}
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
              <Text style={styles.inputLabel}>Title *</Text>
              <TextInput
                style={styles.textInput}
                value={newStory.title}
                onChangeText={(text) => setNewStory({ ...newStory, title: text })}
                placeholder="Enter story title"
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
                      newStory.category === category && styles.categoryButtonActive
                    ]}
                    onPress={() => setNewStory({ ...newStory, category })}
                  >
                    <Text style={[
                      styles.categoryButtonText,
                      newStory.category === category && styles.categoryButtonTextActive
                    ]}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Your Story *</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={newStory.content}
                onChangeText={(text) => setNewStory({ ...newStory, content: text })}
                placeholder="Share your wisdom, experience, or story..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={8}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Add Media (Optional)</Text>
              <View style={styles.mediaButtons}>
                <TouchableOpacity style={styles.mediaButton} onPress={pickImage}>
                  <Ionicons name="image" size={20} color="#FF6B6B" />
                  <Text style={styles.mediaButtonText}>Add Image</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.mediaButton} onPress={pickDocument}>
                  <Ionicons name="document" size={20} color="#FF6B6B" />
                  <Text style={styles.mediaButtonText}>Add Audio/Video</Text>
                </TouchableOpacity>
              </View>
              
              {newStory.media.length > 0 && (
                <View style={styles.mediaPreview}>
                  <Text style={styles.mediaPreviewTitle}>Attachments:</Text>
                  <View style={styles.mediaPreviewList}>
                    {newStory.media.map((media, index) => renderMediaItem(media, index))}
                  </View>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={[styles.submitButton, isLoading && styles.disabledButton]}
              onPress={handlePostStory}
              disabled={isLoading}
            >
              <LinearGradient
                colors={isLoading ? ['#CCC', '#AAA'] : ['#FF6B6B', '#FF8E8E']}
                style={styles.submitButtonGradient}
              >
                <Text style={styles.submitButtonText}>
                  {isLoading ? 'Posting...' : 'Post Story'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </KeyboardAwareScrollView>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationModal}>
            <Text style={styles.confirmationTitle}>Delete Story</Text>
            <Text style={styles.confirmationMessage}>
              Are you sure you want to delete "{storyToDelete?.title}"? This action cannot be undone.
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
                onPress={confirmDeleteStory}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Analytics Modal */}
      <Modal
        visible={showAnalyticsModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAnalyticsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.analyticsModal}>
            <View style={styles.analyticsHeader}>
              <Text style={styles.analyticsTitle}>Story Analytics</Text>
              <TouchableOpacity onPress={() => setShowAnalyticsModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <View style={styles.analyticsContent}>
              <Text style={styles.analyticsStoryTitle}>{storyAnalytics?.title}</Text>
              <View style={styles.analyticsStats}>
                <View style={styles.analyticsStatItem}>
                  <Ionicons name="heart" size={24} color="#FF6B6B" />
                  <Text style={styles.analyticsStatNumber}>{storyAnalytics?.likes || 0}</Text>
                  <Text style={styles.analyticsStatLabel}>Likes</Text>
                </View>
                <View style={styles.analyticsStatItem}>
                  <Ionicons name="chatbubble" size={24} color="#4ECDC4" />
                  <Text style={styles.analyticsStatNumber}>{storyAnalytics?.comments || 0}</Text>
                  <Text style={styles.analyticsStatLabel}>Comments</Text>
                </View>
                <View style={styles.analyticsStatItem}>
                  <Ionicons name="bookmark" size={24} color="#FFA500" />
                  <Text style={styles.analyticsStatNumber}>{storyAnalytics?.saves || 0}</Text>
                  <Text style={styles.analyticsStatLabel}>Saves</Text>
                </View>
                <View style={styles.analyticsStatItem}>
                  <Ionicons name="eye" size={24} color="#666" />
                  <Text style={styles.analyticsStatNumber}>{storyAnalytics?.views || 0}</Text>
                  <Text style={styles.analyticsStatLabel}>Views</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Story Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Story</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowEditModal(false)}
            >
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <KeyboardAwareScrollView style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Story Title *</Text>
              <TextInput
                style={styles.textInput}
                value={newStory.title}
                onChangeText={(text) => setNewStory({ ...newStory, title: text })}
                placeholder="Enter a compelling title for your story"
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
                      newStory.category === category && styles.categoryButtonActive
                    ]}
                    onPress={() => setNewStory({ ...newStory, category })}
                  >
                    <Text style={[
                      styles.categoryButtonText,
                      newStory.category === category && styles.categoryButtonTextActive
                    ]}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Your Story *</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={newStory.content}
                onChangeText={(text) => setNewStory({ ...newStory, content: text })}
                placeholder="Share your wisdom, experience, or story..."
                placeholderTextColor="#999"
                multiline
                numberOfLines={8}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitButton, (!newStory.title.trim() || !newStory.content.trim()) && styles.disabledButton]}
              onPress={handlePostStory}
              disabled={!newStory.title.trim() || !newStory.content.trim()}
            >
              <LinearGradient
                colors={['#FF6B6B', '#FF8E8E']}
                style={styles.submitButtonGradient}
              >
                <Text style={styles.submitButtonText}>Update Story</Text>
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
  postButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  postButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  storiesList: {
    padding: 16,
  },
  storyCard: {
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
  storyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  authorInitial: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  authorDetails: {
    flex: 1,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  storyDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  categoryBadge: {
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FF6B6B',
  },
  storyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  storyContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  expandButtonText: {
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '600',
    marginRight: 4,
  },
  mediaContainer: {
    marginBottom: 12,
  },
  mediaTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  mediaItem: {
    marginRight: 8,
    position: 'relative',
  },
  mediaImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  documentItem: {
    width: 80,
    height: 80,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  documentName: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  removeMediaButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'white',
    borderRadius: 10,
  },
  storyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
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
    height: 120,
    textAlignVertical: 'top',
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
    marginBottom: 8,
  },
  categoryButtonActive: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  categoryButtonText: {
    fontSize: 14,
    color: '#666',
  },
  categoryButtonTextActive: {
    color: 'white',
  },
  mediaButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  mediaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  mediaButtonText: {
    fontSize: 14,
    color: '#FF6B6B',
    marginLeft: 6,
  },
  mediaPreview: {
    marginTop: 12,
  },
  mediaPreviewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  mediaPreviewList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
    marginBottom: 12,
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
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F8F9FA',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignSelf: 'flex-start',
  },
  activeFilterButton: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginLeft: 6,
  },
  activeFilterButtonText: {
    color: 'white',
  },
  savedText: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  yourStoryCard: {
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
  yourStoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  yourStoryTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  yourStoryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  yourStoryCategory: {
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  yourStoryCategoryText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FF6B6B',
  },
  yourStoryDate: {
    fontSize: 12,
    color: '#666',
  },
  yourStoryContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  yourStoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  yourStoryStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  yourStoryStatText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginLeft: 4,
  },
  yourStoryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  yourStoryEditButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFF5F5',
    borderRadius: 8,
  },
  yourStoryEditButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
    marginLeft: 4,
  },
  yourStoryAnalyticsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F0FDFA',
    borderRadius: 8,
  },
  yourStoryAnalyticsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4ECDC4',
    marginLeft: 4,
  },
  yourStoryDeleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
  },
  yourStoryDeleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
    marginLeft: 4,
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
  analyticsModal: {
    backgroundColor: 'white',
    borderRadius: 12,
    margin: 20,
    maxHeight: '80%',
  },
  analyticsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  analyticsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  analyticsContent: {
    padding: 20,
  },
  analyticsStoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  analyticsStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  analyticsStatItem: {
    alignItems: 'center',
  },
  analyticsStatNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  analyticsStatLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  deletingCard: {
    opacity: 0.3,
    transform: [{ scale: 0.95 }],
  },
  storyHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  storyMenuButton: {
    padding: 4,
    borderRadius: 4,
  },
});

export default WisdomStoriesTab;
