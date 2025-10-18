import { useState, useCallback } from 'react';

export const useFeedback = () => {
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);

  const showSuccessMessage = useCallback((message?: string) => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  }, []);

  const showErrorMessage = useCallback((message?: string) => {
    setShowError(true);
    setTimeout(() => setShowError(false), 3000);
  }, []);

  return {
    showSuccess,
    showError,
    showSuccessMessage,
    showErrorMessage
  };
};
