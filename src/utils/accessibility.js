// Accessibility utilities for LifeBridge app

export const accessibilityLabels = {
  // Navigation
  homeTab: 'Home tab',
  skillExchangeTab: 'Skill Exchange tab',
  jobsTab: 'Jobs tab',
  storiesTab: 'Stories tab',
  profileTab: 'Profile tab',
  
  // Buttons
  connectButton: 'Connect with user',
  applyButton: 'Apply for job',
  chatButton: 'Start chat',
  likeButton: 'Like story',
  commentButton: 'Comment on story',
  mentorshipButton: 'Request mentorship',
  postJobButton: 'Post new job',
  searchButton: 'Search',
  filterButton: 'Filter',
  
  // Inputs
  searchInput: 'Search input',
  emailInput: 'Email input',
  passwordInput: 'Password input',
  nameInput: 'Name input',
  bioInput: 'Bio input',
  skillInput: 'Skill input',
  
  // Cards
  userCard: 'User profile card',
  jobCard: 'Job posting card',
  storyCard: 'Story card',
  chatMessage: 'Chat message',
  
  // Modals
  skillModal: 'Add skill modal',
  jobModal: 'Post job modal',
  notificationModal: 'Notifications modal',
};

export const accessibilityHints = {
  connectButton: 'Tap to start a conversation with this user',
  applyButton: 'Tap to apply for this job',
  chatButton: 'Tap to open chat with this user',
  likeButton: 'Tap to like this story',
  commentButton: 'Tap to add a comment',
  mentorshipButton: 'Tap to request mentorship from this user',
  postJobButton: 'Tap to create a new job posting',
  searchInput: 'Type to search for users, jobs, or stories',
  filterButton: 'Tap to filter results',
  skillTag: 'Tap to remove this skill',
  addSkillButton: 'Tap to add a new skill',
};

export const getAccessibilityProps = (type, additionalProps = {}) => {
  const baseProps = {
    accessible: true,
    accessibilityLabel: accessibilityLabels[type] || type,
    accessibilityHint: accessibilityHints[type] || '',
  };
  
  return { ...baseProps, ...additionalProps };
};

export const getInputAccessibilityProps = (type, error = null) => {
  const baseProps = getAccessibilityProps(type);
  
  if (error) {
    return {
      ...baseProps,
      accessibilityLabel: `${baseProps.accessibilityLabel}, Error: ${error}`,
      accessibilityState: { invalid: true },
    };
  }
  
  return baseProps;
};

export const getCardAccessibilityProps = (type, title, subtitle = '') => {
  return {
    accessible: true,
    accessibilityLabel: `${accessibilityLabels[type] || type}, ${title}${subtitle ? `, ${subtitle}` : ''}`,
    accessibilityRole: 'button',
  };
};

export const getListAccessibilityProps = (type, count) => {
  return {
    accessible: true,
    accessibilityLabel: `${type} list with ${count} items`,
    accessibilityRole: 'list',
  };
};
