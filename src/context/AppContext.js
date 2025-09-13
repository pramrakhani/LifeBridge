import React, { createContext, useContext, useState, useEffect } from 'react';
import DataService from '../data/dataService';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [stories, setStories] = useState([]);
  const [chats, setChats] = useState([]);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setLoading(true);
      const data = await DataService.getData();
      if (data) {
        setCurrentUser(data.users.find(user => user.id === 'current_user'));
        setUsers(data.users);
        setJobs(data.jobs);
        setStories(data.stories);
        setChats(data.chats);
        setNotifications(data.notifications);
        
        // Generate AI suggestions
        const suggestions = await DataService.generateAISuggestions();
        setAiSuggestions(suggestions);
      }
    } catch (error) {
      console.error('Error initializing app:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateCurrentUser = async (updates) => {
    try {
      await DataService.updateUser('current_user', updates);
      setCurrentUser(prev => ({ ...prev, ...updates }));
    } catch (error) {
      console.error('Error updating current user:', error);
    }
  };

  const addSkill = async (skill, type) => {
    try {
      const currentSkills = currentUser[type] || [];
      if (!currentSkills.includes(skill)) {
        const updatedSkills = [...currentSkills, skill];
        await updateCurrentUser({ [type]: updatedSkills });
      }
    } catch (error) {
      console.error('Error adding skill:', error);
    }
  };

  const removeSkill = async (skill, type) => {
    try {
      const currentSkills = currentUser[type] || [];
      const updatedSkills = currentSkills.filter(s => s !== skill);
      await updateCurrentUser({ [type]: updatedSkills });
    } catch (error) {
      console.error('Error removing skill:', error);
    }
  };

  const applyToJob = async (jobId) => {
    try {
      const success = await DataService.applyToJob(jobId, 'current_user');
      if (success) {
        // Refresh jobs data
        const data = await DataService.getData();
        setJobs(data.jobs);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error applying to job:', error);
      return false;
    }
  };

  const updateJobApplication = async (jobId, applicantId, status) => {
    try {
      const success = await DataService.updateJobApplication(jobId, applicantId, status);
      if (success) {
        // Refresh jobs data
        const data = await DataService.getData();
        setJobs(data.jobs);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error updating job application:', error);
      return false;
    }
  };

  const addMessage = async (chatId, message) => {
    try {
      const newMessage = await DataService.addMessage(chatId, message);
      if (newMessage) {
        // Refresh chats data
        const data = await DataService.getData();
        setChats(data.chats);
        return newMessage;
      }
      return null;
    } catch (error) {
      console.error('Error adding message:', error);
      return null;
    }
  };

  const createChat = async (participants) => {
    try {
      const newChat = await DataService.createChat(participants);
      if (newChat) {
        setChats(prev => [...prev, newChat]);
        return newChat;
      }
      return null;
    } catch (error) {
      console.error('Error creating chat:', error);
      return null;
    }
  };

  const refreshAISuggestions = async () => {
    try {
      const suggestions = await DataService.generateAISuggestions();
      setAiSuggestions(suggestions);
    } catch (error) {
      console.error('Error refreshing AI suggestions:', error);
    }
  };

  const markNotificationAsRead = async (notificationId) => {
    try {
      const success = await DataService.markNotificationAsRead(notificationId);
      if (success) {
        setNotifications(prev => 
          prev.map(notification => 
            notification.id === notificationId 
              ? { ...notification, read: true }
              : notification
          )
        );
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const addNotification = async (notification) => {
    try {
      const newNotification = await DataService.addNotification(notification);
      if (newNotification) {
        setNotifications(prev => [newNotification, ...prev]);
      }
    } catch (error) {
      console.error('Error adding notification:', error);
    }
  };

  const addJob = async (jobData) => {
    try {
      const newJob = await DataService.addJob(jobData, currentUser?.id);
      if (newJob) {
        setJobs(prev => [newJob, ...prev]);
        return newJob;
      }
      return null;
    } catch (error) {
      console.error('Error adding job:', error);
      return null;
    }
  };

  const addProfile = async (profileData) => {
    try {
      const newProfile = await DataService.addProfile(profileData);
      if (newProfile) {
        setUsers(prev => [...prev, newProfile]);
        return newProfile;
      }
      return null;
    } catch (error) {
      console.error('Error adding profile:', error);
      return null;
    }
  };

  const addStory = async (storyData) => {
    try {
      const newStory = await DataService.addStory(storyData);
      if (newStory) {
        setStories(prev => [newStory, ...prev]);
        return newStory;
      }
      return null;
    } catch (error) {
      console.error('Error adding story:', error);
      return null;
    }
  };

  const deleteStory = async (storyId) => {
    try {
      const success = await DataService.deleteStory(storyId);
      if (success) {
        setStories(prev => prev.filter(story => story.id !== storyId));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting story:', error);
      return false;
    }
  };

  const deleteJob = async (jobId) => {
    try {
      const success = await DataService.deleteJob(jobId);
      if (success) {
        setJobs(prev => prev.filter(job => job.id !== jobId));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting job:', error);
      return false;
    }
  };

  const addGlobalSkill = async (skill) => {
    try {
      const success = await DataService.addGlobalSkill(skill);
      return success;
    } catch (error) {
      console.error('Error adding global skill:', error);
      return false;
    }
  };

  // Token Management Functions
  const getUserTokens = async (userId) => {
    try {
      return await DataService.getUserTokens(userId);
    } catch (error) {
      console.error('Error getting user tokens:', error);
      return 100;
    }
  };

  const addTokens = async (userId, amount) => {
    try {
      const newBalance = await DataService.addTokens(userId, amount);
      if (newBalance !== null) {
        // Update current user's token balance if it's the current user
        if (userId === currentUser?.id) {
          setCurrentUser(prev => ({ ...prev, tokens: newBalance }));
        }
        // Update users array
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, tokens: newBalance } : user
        ));
      }
      return newBalance;
    } catch (error) {
      console.error('Error adding tokens:', error);
      return null;
    }
  };

  const deductTokens = async (userId, amount) => {
    try {
      const newBalance = await DataService.deductTokens(userId, amount);
      if (newBalance !== null) {
        // Update current user's token balance if it's the current user
        if (userId === currentUser?.id) {
          setCurrentUser(prev => ({ ...prev, tokens: newBalance }));
        }
        // Update users array
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, tokens: newBalance } : user
        ));
      }
      return newBalance;
    } catch (error) {
      console.error('Error deducting tokens:', error);
      return null;
    }
  };

  const transferTokens = async (senderId, recipientId, amount) => {
    try {
      const result = await DataService.transferTokens(senderId, recipientId, amount);
      if (result) {
        // Update users array with new token balances
        setUsers(prev => prev.map(user => {
          if (user.id === senderId) {
            return { ...user, tokens: result.senderTokens };
          } else if (user.id === recipientId) {
            return { ...user, tokens: result.recipientTokens };
          }
          return user;
        }));
        
        // Update current user's token balance if they're involved
        if (senderId === currentUser?.id) {
          setCurrentUser(prev => ({ ...prev, tokens: result.senderTokens }));
        } else if (recipientId === currentUser?.id) {
          setCurrentUser(prev => ({ ...prev, tokens: result.recipientTokens }));
        }
      }
      return result;
    } catch (error) {
      console.error('Error transferring tokens:', error);
      return null;
    }
  };

  const addTokenTransaction = async (chatId, senderId, recipientId, amount, type = 'transfer') => {
    try {
      return await DataService.addTokenTransaction(chatId, senderId, recipientId, amount, type);
    } catch (error) {
      console.error('Error adding token transaction:', error);
      return null;
    }
  };

  const value = {
    currentUser,
    users,
    jobs,
    stories,
    chats,
    aiSuggestions,
    notifications,
    loading,
    updateCurrentUser,
    addSkill,
    removeSkill,
    applyToJob,
    updateJobApplication,
    addMessage,
    createChat,
    refreshAISuggestions,
    markNotificationAsRead,
    addNotification,
    addJob,
    addProfile,
    addStory,
    deleteStory,
    deleteJob,
    addGlobalSkill,
    getUserTokens,
    addTokens,
    deductTokens,
    transferTokens,
    addTokenTransaction,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
