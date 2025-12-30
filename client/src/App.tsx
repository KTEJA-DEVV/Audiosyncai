import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { toastConfig } from './components/ui';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ConnectionStatus from './components/shared/ConnectionStatus';
import ErrorBoundary from './components/shared/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import AuthCallback from './pages/AuthCallback';
import Dashboard from './pages/producer/Dashboard';
import LiveSession from './pages/producer/LiveSession';
import SongHistory from './pages/producer/SongHistory';
import NotFound from './pages/NotFound';
import Join from './pages/Join';
import VotingSession from './pages/user/VotingSession';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SocketProvider>
            <BrowserRouter>
              <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route
                path="/home"
                element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/sessions/:sessionId"
                element={
                  <ProtectedRoute>
                    <LiveSession />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <SongHistory />
                  </ProtectedRoute>
                }
              />
              <Route path="/join" element={<Join />} />
              <Route path="/vote/:sessionId" element={<VotingSession />} />
              <Route path="*" element={<NotFound />} />
                  </Routes>
            <ConnectionStatus />
            </BrowserRouter>
            <Toaster {...toastConfig} />
          </SocketProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;

