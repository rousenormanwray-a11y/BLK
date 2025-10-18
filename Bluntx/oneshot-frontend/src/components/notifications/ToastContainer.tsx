import React from 'react';

interface ToastContainerProps {
  position?: string;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ position = 'top-right' }) => {
  return (
    <div className={`fixed ${position === 'top-right' ? 'top-4 right-4' : 'top-4 left-4'} z-50`}>
      {/* Toast notifications will be rendered here */}
    </div>
  );
};

export default ToastContainer;
