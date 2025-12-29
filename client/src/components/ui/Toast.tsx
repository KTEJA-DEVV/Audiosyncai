/**
 * Toast component configuration for react-hot-toast
 * This file exports the toast configuration to be used in App.tsx
 */

import { ToasterProps } from 'react-hot-toast';

export const toastConfig: ToasterProps = {
  position: 'bottom-center',
  toastOptions: {
    duration: 3000,
    style: {
      background: '#151A21',
      color: '#E6EAF0',
      border: '1px solid #222A35',
      borderRadius: '12px',
      padding: '12px 16px',
      fontSize: '14px',
      fontFamily: 'Inter, system-ui, sans-serif',
    },
    success: {
      iconTheme: {
        primary: '#3ED6C2',
        secondary: '#151A21',
      },
      style: {
        border: '1px solid #222A35',
      },
    },
    error: {
      iconTheme: {
        primary: '#EF4444',
        secondary: '#151A21',
      },
      style: {
        border: '1px solid #222A35',
      },
    },
  },
};

/**
 * Custom toast styles can be applied via className in toast calls:
 * 
 * toast.success('Message', {
 *   className: 'custom-toast',
 * })
 */

export default toastConfig;

