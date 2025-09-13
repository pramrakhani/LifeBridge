import AsyncStorage from '@react-native-async-storage/async-storage';

// Common skills list
export const COMMON_SKILLS = [
  'JavaScript', 'React', 'Python', 'Java', 'C++', 'C#', 'Swift', 'Kotlin',
  'HTML', 'CSS', 'Node.js', 'Express', 'MongoDB', 'SQL', 'Firebase',
  'Cooking', 'Baking', 'Gardening', 'Photography', 'Video Editing',
  'Graphic Design', 'UI/UX Design', 'Web Design', 'Mobile App Development',
  'Data Science', 'Machine Learning', 'Artificial Intelligence',
  'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Portuguese',
  'Piano', 'Guitar', 'Violin', 'Singing', 'Music Production',
  'Drawing', 'Painting', 'Sculpting', 'Digital Art', 'Illustration',
  'Yoga', 'Meditation', 'Fitness Training', 'Martial Arts', 'Dancing',
  'Woodworking', 'Carpentry', 'Plumbing', 'Electrical Work', 'Auto Repair',
  'Writing', 'Creative Writing', 'Poetry', 'Journalism', 'Blogging',
  'Public Speaking', 'Presentation Skills', 'Leadership', 'Management',
  'Financial Planning', 'Investment', 'Accounting', 'Business Strategy',
  'Teaching', 'Tutoring', 'Mentoring', 'Coaching', 'Training',
  'Translation', 'Interpretation', 'Language Teaching',
  'Event Planning', 'Project Management', 'Marketing', 'Sales',
  'Research', 'Analysis', 'Problem Solving', 'Critical Thinking'
];

// Global skills list that can be updated
let globalSkills = [...COMMON_SKILLS];

export const getGlobalSkills = () => globalSkills;

export const addGlobalSkill = (skill) => {
  const trimmedSkill = skill.trim();
  if (trimmedSkill && !globalSkills.some(s => s.toLowerCase() === trimmedSkill.toLowerCase())) {
    globalSkills.push(trimmedSkill);
    return true;
  }
  return false;
};

// Mock data storage
class DataService {
  constructor() {
    this.storageKey = 'lifebridge_data';
    this.initializeData();
  }

  async initializeData() {
    try {
      const existingData = await AsyncStorage.getItem(this.storageKey);
      if (!existingData) {
        await this.createInitialData();
      }
    } catch (error) {
      console.error('Error initializing data:', error);
    }
  }

  async createInitialData() {
    const initialData = {
      users: [
        {
          id: 'current_user',
          name: 'Alex Johnson',
          age: 28,
          bio: 'Passionate about learning and sharing knowledge. Love connecting with people from different generations.',
          skillsToTeach: ['JavaScript', 'React Native', 'Photography', 'Cooking'],
          skillsToLearn: ['Gardening', 'Woodworking', 'Meditation', 'Spanish'],
          location: 'San Francisco, CA',
          joinDate: 'January 2024',
          stats: {
            connections: 12,
            storiesShared: 3,
            jobsCompleted: 8,
            skillsExchanged: 15,
          },
        },
        {
          id: '1',
          name: 'Sarah Johnson',
          age: 28,
          bio: 'Software engineer passionate about teaching coding to beginners',
          skillsToTeach: ['JavaScript', 'React', 'Python'],
          skillsToLearn: ['Cooking', 'Gardening', 'Photography'],
          avatar: '👩‍💻',
        },
        {
          id: '2',
          name: 'Michael Chen',
          age: 45,
          bio: 'Experienced chef and restaurant owner, love sharing culinary secrets',
          skillsToTeach: ['Cooking', 'Restaurant Management', 'Food Photography'],
          skillsToLearn: ['Technology', 'Social Media Marketing'],
          avatar: '👨‍🍳',
        },
        {
          id: '3',
          name: 'Emma Rodriguez',
          age: 22,
          bio: 'Art student specializing in digital design and illustration',
          skillsToTeach: ['Digital Art', 'Photoshop', 'UI/UX Design'],
          skillsToLearn: ['Business', 'Financial Planning', 'Public Speaking'],
          avatar: '👩‍🎨',
        },
        {
          id: '4',
          name: 'David Thompson',
          age: 60,
          bio: 'Retired teacher with 35 years of experience in mathematics',
          skillsToTeach: ['Mathematics', 'Teaching', 'Problem Solving'],
          skillsToLearn: ['Technology', 'Social Media', 'Online Learning'],
          avatar: '👨‍🏫',
        },
        {
          id: '5',
          name: 'Lisa Park',
          age: 35,
          bio: 'Yoga instructor and wellness coach',
          skillsToTeach: ['Yoga', 'Meditation', 'Wellness', 'Mindfulness'],
          skillsToLearn: ['Technology', 'Business Development'],
          avatar: '🧘‍♀️',
        },
      ],
      jobs: [
        {
          id: '1',
          title: 'Tutoring Math for High School Student',
          description: 'Help a 16-year-old student with algebra and geometry. 2 hours per week, flexible schedule.',
          paymentType: 'paid',
          amount: '$25/hour',
          location: 'Online',
          postedBy: 'Sarah M.',
          category: 'Education',
          urgency: 'normal',
          requirements: ['Mathematics background', 'Teaching experience', 'Patience'],
          applicants: [],
          status: 'open',
        },
        {
          id: '2',
          title: 'Garden Design Consultation',
          description: 'Need help designing a small backyard garden. Looking for someone with landscaping experience.',
          paymentType: 'token',
          amount: '50 tokens',
          location: 'Local - Downtown',
          postedBy: 'Mike R.',
          category: 'Design',
          urgency: 'low',
          requirements: ['Landscaping knowledge', 'Design skills', 'Plant expertise'],
          applicants: [],
          status: 'open',
        },
        {
          id: '3',
          title: 'Photo Editing for Social Media',
          description: 'Edit 20 photos for Instagram posts. Basic color correction and retouching needed.',
          paymentType: 'paid',
          amount: '$15/hour',
          location: 'Remote',
          postedBy: 'Emma L.',
          category: 'Creative',
          urgency: 'high',
          requirements: ['Photoshop skills', 'Photo editing experience', 'Creative eye'],
          applicants: [],
          status: 'open',
        },
        {
          id: '4',
          title: 'Language Exchange - Spanish/English',
          description: 'Practice Spanish conversation in exchange for English practice. 1 hour sessions.',
          paymentType: 'exchange',
          amount: 'Skill Exchange',
          location: 'Online',
          postedBy: 'Carlos G.',
          category: 'Language',
          urgency: 'normal',
          requirements: ['Native English speaker', 'Basic Spanish knowledge', 'Conversation skills'],
          applicants: [],
          status: 'open',
        },
        {
          id: '5',
          title: 'Small Business Logo Design',
          description: 'Create a simple logo for a local bakery. Must be creative and professional.',
          paymentType: 'paid',
          amount: '$100 fixed',
          location: 'Remote',
          postedBy: 'Anna K.',
          category: 'Design',
          urgency: 'normal',
          requirements: ['Graphic design skills', 'Logo design experience', 'Creative portfolio'],
          applicants: [],
          status: 'open',
        },
      ],
      stories: [
        {
          id: '1',
          title: 'Growing Up in the 1960s',
          author: 'Margaret Thompson',
          age: 72,
          category: 'Life Experience',
          content: 'I remember when we didn\'t have television until I was 10 years old. We would gather around the radio every evening to listen to stories and news. Life was simpler then, but we found joy in the little things...',
          type: 'text',
          likes: 24,
          comments: 8,
          videoUrl: null,
          audioUrl: null,
          isMentor: true,
        },
        {
          id: '2',
          title: 'Lessons from My Grandmother',
          author: 'David Chen',
          age: 45,
          category: 'Wisdom',
          content: 'My grandmother always said, "Hard work never killed anyone, but worry will." She taught me that persistence and a positive attitude can overcome any obstacle...',
          type: 'text',
          likes: 18,
          comments: 12,
          videoUrl: null,
          audioUrl: null,
          isMentor: true,
        },
        {
          id: '3',
          title: 'The Art of Traditional Cooking',
          author: 'Maria Rodriguez',
          age: 58,
          category: 'Skills',
          content: 'Cooking is not just about following recipes, it\'s about understanding ingredients and their stories. Let me share the secret techniques passed down through generations...',
          type: 'video',
          likes: 32,
          comments: 15,
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          audioUrl: null,
          isMentor: true,
        },
        {
          id: '4',
          title: 'My Journey as a Young Entrepreneur',
          author: 'Alex Kim',
          age: 25,
          category: 'Modern Life',
          content: 'Starting a business at 22 was terrifying, but the older mentors I found through this community gave me the courage to take the leap. Here\'s what I learned...',
          type: 'text',
          likes: 15,
          comments: 6,
          videoUrl: null,
          audioUrl: null,
          isMentor: false,
        },
        {
          id: '5',
          title: 'The Wisdom of Patience',
          author: 'Robert Johnson',
          age: 67,
          category: 'Philosophy',
          content: 'In our fast-paced world, we\'ve forgotten the value of patience. Let me tell you about a time when waiting taught me more than rushing ever could...',
          type: 'audio',
          likes: 28,
          comments: 9,
          videoUrl: null,
          audioUrl: 'audio_placeholder.mp3',
          isMentor: true,
        },
      ],
      chats: [
        {
          id: '1',
          participants: ['current_user', '1'],
          messages: [
            {
              id: '1',
              senderId: '1',
              text: 'Hi! I saw you teach JavaScript. I\'d love to learn!',
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: '2',
              senderId: 'current_user',
              text: 'Hello! I\'d be happy to help you learn JavaScript. What\'s your current level?',
              timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: '3',
              senderId: '1',
              text: 'I\'m a complete beginner. I\'ve never programmed before.',
              timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
            },
            {
              id: '4',
              senderId: 'current_user',
              text: 'Perfect! I\'ll start with the basics. When would you like to begin?',
              timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            },
          ],
          lastMessage: 'Perfect! I\'ll start with the basics. When would you like to begin?',
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          participants: ['current_user', '2'],
          messages: [
            {
              id: '1',
              senderId: '2',
              text: 'When can we schedule the cooking lesson?',
              timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            },
          ],
          lastMessage: 'When can we schedule the cooking lesson?',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
      aiSuggestions: [],
      notifications: [
        {
          id: '1',
          type: 'skill_match',
          title: 'New Skill Match!',
          message: 'Sarah wants to learn JavaScript which you can teach',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          read: false,
          userId: '1',
        },
        {
          id: '2',
          type: 'job_match',
          title: 'Job Match Found',
          message: 'A tutoring job matches your skills',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          read: false,
          jobId: '1',
        },
        {
          id: '3',
          type: 'message',
          title: 'New Message',
          message: 'You have a new message from Michael',
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          read: true,
          chatId: '1',
        },
        {
          id: '4',
          type: 'mentorship',
          title: 'Mentorship Request',
          message: 'Emma requested mentorship from you',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          read: false,
          userId: '3',
        },
      ],
    };

    await AsyncStorage.setItem(this.storageKey, JSON.stringify(initialData));
  }

  async getData() {
    try {
      const data = await AsyncStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting data:', error);
      return null;
    }
  }

  async updateData(updates) {
    try {
      const currentData = await this.getData();
      const newData = { ...currentData, ...updates };
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(newData));
      return newData;
    } catch (error) {
      console.error('Error updating data:', error);
      return null;
    }
  }

  // User management
  async getCurrentUser() {
    const data = await this.getData();
    return data?.users?.find(user => user.id === 'current_user');
  }

  async updateUser(userId, updates) {
    const data = await this.getData();
    if (data?.users) {
      const userIndex = data.users.findIndex(user => user.id === userId);
      if (userIndex !== -1) {
        data.users[userIndex] = { ...data.users[userIndex], ...updates };
        await this.updateData(data);
      }
    }
  }

  // Chat management
  async getChats() {
    const data = await this.getData();
    return data?.chats || [];
  }

  async getChat(chatId) {
    const chats = await this.getChats();
    return chats.find(chat => chat.id === chatId);
  }

  async addMessage(chatId, message) {
    const data = await this.getData();
    if (data?.chats) {
      const chatIndex = data.chats.findIndex(chat => chat.id === chatId);
      if (chatIndex !== -1) {
        const newMessage = {
          id: Date.now().toString(),
          ...message,
          timestamp: new Date().toISOString(),
        };
        data.chats[chatIndex].messages.push(newMessage);
        data.chats[chatIndex].lastMessage = message.text;
        data.chats[chatIndex].timestamp = newMessage.timestamp;
        await this.updateData(data);
        return newMessage;
      }
    }
    return null;
  }

  async createChat(participants) {
    const data = await this.getData();
    if (data?.chats) {
      const newChat = {
        id: Date.now().toString(),
        participants,
        messages: [],
        lastMessage: '',
        timestamp: new Date().toISOString(),
      };
      data.chats.push(newChat);
      await this.updateData(data);
      return newChat;
    }
    return null;
  }

  // Job management
  async getJobs() {
    const data = await this.getData();
    return data?.jobs || [];
  }

  async addJob(jobData) {
    try {
      const data = await this.getData();
      if (data?.jobs) {
        const newJob = {
          id: Date.now().toString(),
          ...jobData,
          posterId: 'current_user',
          status: 'active',
          applicants: [],
          createdAt: new Date().toISOString(),
        };
        
        data.jobs.unshift(newJob);
        await this.saveData(data);
        return newJob;
      }
      return null;
    } catch (error) {
      console.error('Error adding job:', error);
      return null;
    }
  }

  async addProfile(profileData) {
    try {
      const data = await this.getData();
      if (data?.users) {
        const newProfile = {
          ...profileData,
          id: Date.now().toString(),
          isMentor: true,
          createdAt: new Date().toISOString(),
        };
        
        data.users.push(newProfile);
        await this.saveData(data);
        return newProfile;
      }
      return null;
    } catch (error) {
      console.error('Error adding profile:', error);
      return null;
    }
  }

  async addStory(storyData) {
    try {
      const data = await this.getData();
      if (data?.stories) {
        const newStory = {
          ...storyData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };
        
        data.stories.unshift(newStory);
        await this.saveData(data);
        return newStory;
      }
      return null;
    } catch (error) {
      console.error('Error adding story:', error);
      return null;
    }
  }

  async addGlobalSkill(skill) {
    try {
      const data = await this.getData();
      if (!data.globalSkills) {
        data.globalSkills = [...COMMON_SKILLS];
      }
      
      const trimmedSkill = skill.trim();
      if (trimmedSkill && !data.globalSkills.some(s => s.toLowerCase() === trimmedSkill.toLowerCase())) {
        data.globalSkills.push(trimmedSkill);
        await this.saveData(data);
        
        // Update the in-memory global skills
        globalSkills = data.globalSkills;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error adding global skill:', error);
      return false;
    }
  }

  async getGlobalSkills() {
    try {
      const data = await this.getData();
      if (data?.globalSkills) {
        globalSkills = data.globalSkills;
        return data.globalSkills;
      }
      return COMMON_SKILLS;
    } catch (error) {
      console.error('Error getting global skills:', error);
      return COMMON_SKILLS;
    }
  }

  async applyToJob(jobId, applicantId) {
    const data = await this.getData();
    if (data?.jobs) {
      const jobIndex = data.jobs.findIndex(job => job.id === jobId);
      if (jobIndex !== -1) {
        if (!data.jobs[jobIndex].applicants) {
          data.jobs[jobIndex].applicants = [];
        }
        const existingApplication = data.jobs[jobIndex].applicants.find(
          app => app.applicantId === applicantId
        );
        if (!existingApplication) {
          data.jobs[jobIndex].applicants.push({
            applicantId,
            status: 'pending',
            appliedAt: new Date().toISOString(),
          });
          await this.updateData(data);
          return true;
        }
      }
    }
    return false;
  }

  async updateJobApplication(jobId, applicantId, status) {
    const data = await this.getData();
    if (data?.jobs) {
      const jobIndex = data.jobs.findIndex(job => job.id === jobId);
      if (jobIndex !== -1 && data.jobs[jobIndex].applicants) {
        const appIndex = data.jobs[jobIndex].applicants.findIndex(
          app => app.applicantId === applicantId
        );
        if (appIndex !== -1) {
          data.jobs[jobIndex].applicants[appIndex].status = status;
          data.jobs[jobIndex].applicants[appIndex].updatedAt = new Date().toISOString();
          await this.updateData(data);
          
          // Add notification for status change
          if (status === 'accepted' || status === 'declined') {
            const job = data.jobs[jobIndex];
            const applicant = data.jobs[jobIndex].applicants[appIndex];
            const notification = {
              id: Date.now().toString(),
              type: 'job_application_update',
              title: status === 'accepted' ? 'Application Accepted!' : 'Application Update',
              message: status === 'accepted' 
                ? `Congratulations! Your application for "${job.title}" has been accepted.`
                : `Your application for "${job.title}" has been ${status}.`,
              data: {
                jobId,
                status,
                jobTitle: job.title,
              },
              timestamp: new Date().toISOString(),
              read: false,
              userId: applicantId,
            };
            
            await this.addNotification(notification);
          }
          
          return true;
        }
      }
    }
    return false;
  }

  // AI Suggestions
  async generateAISuggestions() {
    const data = await this.getData();
    const currentUser = data?.users?.find(user => user.id === 'current_user');
    const otherUsers = data?.users?.filter(user => user.id !== 'current_user');
    const jobs = data?.jobs || [];

    const suggestions = [];

    // Find people who want to learn skills you teach
    otherUsers.forEach(user => {
      const matchingSkills = user.skillsToLearn.filter(skill =>
        currentUser.skillsToTeach.includes(skill)
      );
      if (matchingSkills.length > 0) {
        suggestions.push({
          id: `teach-${user.id}`,
          type: 'teach_opportunity',
          title: `Teach ${matchingSkills.join(', ')} to ${user.name}`,
          description: `${user.name} wants to learn ${matchingSkills.join(', ')} which you can teach!`,
          userId: user.id,
          skills: matchingSkills,
          priority: 'high',
        });
      }
    });

    // Find people who can teach skills you want to learn
    otherUsers.forEach(user => {
      const matchingSkills = user.skillsToTeach.filter(skill =>
        currentUser.skillsToLearn.includes(skill)
      );
      if (matchingSkills.length > 0) {
        suggestions.push({
          id: `learn-${user.id}`,
          type: 'learn_opportunity',
          title: `Learn ${matchingSkills.join(', ')} from ${user.name}`,
          description: `${user.name} can teach you ${matchingSkills.join(', ')}!`,
          userId: user.id,
          skills: matchingSkills,
          priority: 'high',
        });
      }
    });

    // Find jobs matching your skills
    jobs.forEach(job => {
      const matchingSkills = job.requirements?.filter(req =>
        currentUser.skillsToTeach.some(skill =>
          skill.toLowerCase().includes(req.toLowerCase()) ||
          req.toLowerCase().includes(skill.toLowerCase())
        )
      );
      if (matchingSkills && matchingSkills.length > 0) {
        suggestions.push({
          id: `job-${job.id}`,
          type: 'job_opportunity',
          title: `Job Match: ${job.title}`,
          description: `This job matches your skills: ${matchingSkills.join(', ')}`,
          jobId: job.id,
          skills: matchingSkills,
          priority: 'medium',
        });
      }
    });

    return suggestions.slice(0, 5); // Return top 5 suggestions
  }

  // Notification management
  async getNotifications() {
    const data = await this.getData();
    return data?.notifications || [];
  }

  async addNotification(notification) {
    const data = await this.getData();
    if (data?.notifications) {
      const newNotification = {
        id: Date.now().toString(),
        ...notification,
        timestamp: new Date().toISOString(),
        read: false,
      };
      data.notifications.unshift(newNotification);
      await this.updateData(data);
      return newNotification;
    }
    return null;
  }

  async markNotificationAsRead(notificationId) {
    const data = await this.getData();
    if (data?.notifications) {
      const notificationIndex = data.notifications.findIndex(n => n.id === notificationId);
      if (notificationIndex !== -1) {
        data.notifications[notificationIndex].read = true;
        await this.updateData(data);
        return true;
      }
    }
    return false;
  }

  async markAllNotificationsAsRead() {
    const data = await this.getData();
    if (data?.notifications) {
      data.notifications.forEach(notification => {
        notification.read = true;
      });
      await this.updateData(data);
      return true;
    }
    return false;
  }

  async deleteNotification(notificationId) {
    const data = await this.getData();
    if (data?.notifications) {
      data.notifications = data.notifications.filter(n => n.id !== notificationId);
      await this.updateData(data);
      return true;
    }
    return false;
  }
}

export default new DataService();
