import { Alert } from 'react-native';

type ErrorType = 'validation' | 'network' | 'auth' | 'server' | 'unknown';

interface ErrorConfig {
  type: ErrorType;
  message: string;
  title?: string;
  retry?: () => void;
}

export class AppError extends Error {
  type: ErrorType;

  constructor(type: ErrorType, message: string) {
    super(message);
    this.type = type;
    this.name = 'AppError';
  }
}

export const handleError = ({ type, message, title, retry }: ErrorConfig) => {
  console.error(`[${type.toUpperCase()}] ${message}`);

  const buttons = [
    { text: 'OK' },
    ...(retry ? [{ text: 'Retry', onPress: retry }] : []),
  ];

  const errorTitle = title || {
    validation: 'Validation Error',
    network: 'Network Error',
    auth: 'Authentication Error',
    server: 'Server Error',
    unknown: 'Error',
  }[type];

  Alert.alert(errorTitle, message, buttons);
};

export const handleNetworkError = (error: Error, retry?: () => void) => {
  handleError({
    type: 'network',
    message: 'Please check your internet connection and try again.',
    retry,
  });
};

export const handleAuthError = (error: Error) => {
  handleError({
    type: 'auth',
    message: error.message || 'Authentication failed. Please try again.',
  });
};

export const handleServerError = (error: Error, retry?: () => void) => {
  handleError({
    type: 'server',
    message: 'Something went wrong on our end. Please try again later.',
    retry,
  });
};

export const handleValidationError = (error: Error) => {
  handleError({
    type: 'validation',
    message: error.message || 'Please check your input and try again.',
  });
};

export const handleUnknownError = (error: Error, retry?: () => void) => {
  handleError({
    type: 'unknown',
    message: 'An unexpected error occurred. Please try again.',
    retry,
  });
};