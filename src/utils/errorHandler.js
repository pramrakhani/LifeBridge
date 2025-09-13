// Error handling utilities for LifeBridge app

export const ErrorTypes = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTH_ERROR: 'AUTH_ERROR',
  PERMISSION_ERROR: 'PERMISSION_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
};

export const ErrorMessages = {
  [ErrorTypes.NETWORK_ERROR]: 'Please check your internet connection and try again.',
  [ErrorTypes.VALIDATION_ERROR]: 'Please check your input and try again.',
  [ErrorTypes.AUTH_ERROR]: 'Please log in again to continue.',
  [ErrorTypes.PERMISSION_ERROR]: 'You don\'t have permission to perform this action.',
  [ErrorTypes.UNKNOWN_ERROR]: 'Something went wrong. Please try again later.',
};

export class AppError extends Error {
  constructor(type, message, originalError = null) {
    super(message);
    this.type = type;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

export const handleError = (error, context = '') => {
  console.error(`Error in ${context}:`, error);
  
  let errorType = ErrorTypes.UNKNOWN_ERROR;
  let userMessage = ErrorMessages[ErrorTypes.UNKNOWN_ERROR];
  
  if (error instanceof AppError) {
    errorType = error.type;
    userMessage = error.message;
  } else if (error.message?.includes('Network')) {
    errorType = ErrorTypes.NETWORK_ERROR;
    userMessage = ErrorMessages[ErrorTypes.NETWORK_ERROR];
  } else if (error.message?.includes('validation') || error.message?.includes('required')) {
    errorType = ErrorTypes.VALIDATION_ERROR;
    userMessage = error.message;
  } else if (error.message?.includes('auth') || error.message?.includes('login')) {
    errorType = ErrorTypes.AUTH_ERROR;
    userMessage = ErrorMessages[ErrorTypes.AUTH_ERROR];
  } else if (error.message?.includes('permission')) {
    errorType = ErrorTypes.PERMISSION_ERROR;
    userMessage = ErrorMessages[ErrorTypes.PERMISSION_ERROR];
  }
  
  return {
    type: errorType,
    message: userMessage,
    originalError: error,
    context,
    timestamp: new Date().toISOString(),
  };
};

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  if (password.length < 6) {
    throw new AppError(ErrorTypes.VALIDATION_ERROR, 'Password must be at least 6 characters long');
  }
  return true;
};

export const validateRequired = (value, fieldName) => {
  if (!value || value.trim().length === 0) {
    throw new AppError(ErrorTypes.VALIDATION_ERROR, `${fieldName} is required`);
  }
  return true;
};

export const validateAge = (age) => {
  const ageNum = parseInt(age);
  if (isNaN(ageNum) || ageNum < 13 || ageNum > 120) {
    throw new AppError(ErrorTypes.VALIDATION_ERROR, 'Age must be between 13 and 120');
  }
  return true;
};

export const validateBio = (bio) => {
  if (bio.length < 10) {
    throw new AppError(ErrorTypes.VALIDATION_ERROR, 'Bio must be at least 10 characters long');
  }
  return true;
};

export const safeAsyncOperation = async (operation, context = '') => {
  try {
    return await operation();
  } catch (error) {
    const handledError = handleError(error, context);
    throw new AppError(handledError.type, handledError.message, error);
  }
};

export const retryOperation = async (operation, maxRetries = 3, delay = 1000) => {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
      }
    }
  }
  
  throw lastError;
};
