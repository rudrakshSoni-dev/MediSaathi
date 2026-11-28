import { RouterProvider } from 'react-router';
import { router } from './routes.jsx';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { Toaster } from '../components/Toaster.jsx';
import { LockScreen } from './LockScreen.jsx';
import { BiometricOffer } from './BiometricOffer.jsx';

export function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
      <BiometricOffer />
      <LockScreen />
      <Toaster />
    </ErrorBoundary>
  );
}
