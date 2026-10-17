import { Toaster } from 'sonner';
import { useUI } from '../../context/useUI.js';

export const ToastContainer = () => {
  const { theme } = useUI();

  return (
    <Toaster
      theme={theme === 'dark' ? 'dark' : 'light'}
      position="bottom-right"
      richColors
      closeButton
      toastOptions={{
        className: 'font-sans rounded-2xl border border-border shadow-xl',
        duration: 4000
      }}
    />
  );
};

export default ToastContainer;
