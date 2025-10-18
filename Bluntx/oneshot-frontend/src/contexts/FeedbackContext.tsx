import React, { createContext, useContext } from 'react';

interface FeedbackContextType {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
}

const FeedbackContext = createContext<FeedbackContextType>({
  showSuccess: () => {},
  showError: () => {},
  showInfo: () => {},
});

export const useFeedback = () => useContext(FeedbackContext);

export const FeedbackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const showSuccess = (message: string) => {
    // In a real app, this would show a toast notification
    console.log('Success:', message);
  };

  const showError = (message: string) => {
    // In a real app, this would show an error toast
    console.error('Error:', message);
  };

  const showInfo = (message: string) => {
    // In a real app, this would show an info toast
    console.log('Info:', message);
  };

  return (
    <FeedbackContext.Provider value={{ showSuccess, showError, showInfo }}>
      {children}
    </FeedbackContext.Provider>
  );
};