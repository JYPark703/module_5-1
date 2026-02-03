import { render, screen, waitFor } from '@testing-library/react';
import ProtectedRoute from '@/components/ProtectedRoute';
import { AuthProvider } from '@/contexts/AuthContext';
import { createMockFetch, mockUser } from '../mocks/handlers';
import { mockPush } from '../setupTests';

// Test content component
const TestContent = () => <div data-testid="protected-content">Protected Content</div>;

describe('ProtectedRoute', () => {
  let mockFetchInstance: ReturnType<typeof createMockFetch>;

  beforeEach(() => {
    mockFetchInstance = createMockFetch();
    global.fetch = mockFetchInstance.mockFetch;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Loading state', () => {
    it('shows loading spinner while checking authentication', async () => {
      // Mock slow auth check
      mockFetchInstance.mockFetch.mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  json: () => Promise.resolve(mockUser),
                }),
              100
            )
          )
      );

      // Set token to trigger auth check
      localStorage.setItem('token', 'test-token');

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      // Should show loading initially
      expect(screen.getByText('로딩 중...')).toBeInTheDocument();

      // Clean up
      localStorage.removeItem('token');
    });
  });

  describe('Authenticated user', () => {
    it('renders children when user is authenticated', async () => {
      // Set token
      localStorage.setItem('token', 'valid-token');

      // Mock successful auth check
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('protected-content')).toBeInTheDocument();
      });

      expect(screen.getByText('Protected Content')).toBeInTheDocument();

      // Clean up
      localStorage.removeItem('token');
    });

    it('does not redirect when user is authenticated', async () => {
      // Set token
      localStorage.setItem('token', 'valid-token');

      // Mock successful auth check
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('protected-content')).toBeInTheDocument();
      });

      // Should NOT redirect
      expect(mockPush).not.toHaveBeenCalledWith('/login');

      // Clean up
      localStorage.removeItem('token');
    });
  });

  describe('Unauthenticated user', () => {
    it('redirects to login page when user is not authenticated', async () => {
      // No token set (unauthenticated)

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login');
      });
    });

    it('shows redirecting message when not authenticated', async () => {
      // No token set

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByText('로그인 페이지로 이동 중...')).toBeInTheDocument();
      });
    });

    it('does not render children when user is not authenticated', async () => {
      // No token set

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login');
      });

      // Protected content should NOT be visible
      expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
    });
  });

  describe('Invalid token', () => {
    it('redirects to login when token is invalid', async () => {
      // Set invalid token
      localStorage.setItem('token', 'invalid-token');

      // Mock failed auth check (invalid token)
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ detail: 'Invalid token' }),
        })
      );

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login');
      });

      // Clean up
      localStorage.removeItem('token');
    });

    it('does not render children when token is invalid', async () => {
      // Set invalid token
      localStorage.setItem('token', 'invalid-token');

      // Mock failed auth check
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ detail: 'Invalid token' }),
        })
      );

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login');
      });

      // Protected content should NOT be visible
      expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();

      // Clean up
      localStorage.removeItem('token');
    });
  });

  describe('Expired token', () => {
    it('redirects to login when token is expired', async () => {
      // Set expired token
      localStorage.setItem('token', 'expired-token');

      // Mock failed auth check (expired token)
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ detail: 'Token has expired' }),
        })
      );

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login');
      });

      // Clean up
      localStorage.removeItem('token');
    });
  });

  describe('Network errors', () => {
    it('redirects to login on network error during auth check', async () => {
      // Set token
      localStorage.setItem('token', 'valid-token');

      // Mock network error
      mockFetchInstance.mockFetch.mockImplementationOnce(() => Promise.reject(new Error('Network error')));

      render(
        <AuthProvider>
          <ProtectedRoute>
            <TestContent />
          </ProtectedRoute>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login');
      });

      // Clean up
      localStorage.removeItem('token');
    });
  });
});
