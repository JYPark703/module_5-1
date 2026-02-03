import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { createMockFetch, mockTokenResponse, mockUser } from '../mocks/handlers';
import { mockPush, localStorageMock } from '../setupTests';

// Test component that uses the auth context
const TestComponent = () => {
  const { user, loading, login, logout, register } = useAuth();

  return (
    <div>
      <div data-testid="loading">{loading ? 'loading' : 'not-loading'}</div>
      <div data-testid="user">{user ? user.email : 'no-user'}</div>
      <button onClick={() => login('test@example.com', 'password123')}>Login</button>
      <button onClick={logout}>Logout</button>
      <button onClick={() => register('testuser', 'test@example.com', 'password123')}>Register</button>
    </div>
  );
};

// Test component that throws error outside provider
const TestComponentOutsideProvider = () => {
  try {
    useAuth();
    return <div>No error</div>;
  } catch (error) {
    return <div data-testid="error">{(error as Error).message}</div>;
  }
};

describe('AuthContext', () => {
  let mockFetchInstance: ReturnType<typeof createMockFetch>;

  beforeEach(() => {
    mockFetchInstance = createMockFetch();
    global.fetch = mockFetchInstance.mockFetch;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('useAuth hook', () => {
    it('throws error when used outside AuthProvider', () => {
      render(<TestComponentOutsideProvider />);

      expect(screen.getByTestId('error')).toHaveTextContent('useAuth must be used within an AuthProvider');
    });
  });

  describe('Initial state', () => {
    it('shows loading state initially', async () => {
      // Mock auth check (no token)
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ detail: 'Not authenticated' }),
        })
      );

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      // Initially loading
      expect(screen.getByTestId('loading')).toHaveTextContent('loading');

      // After auth check completes
      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
      });
    });

    it('sets user to null when no token exists', async () => {
      // Mock auth check (no token scenario - localStorage is empty)
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
      });

      expect(screen.getByTestId('user')).toHaveTextContent('no-user');
    });

    it('fetches user data when token exists in localStorage', async () => {
      // Set token in localStorage before rendering
      localStorageMock.setItem('token', 'existing-token');
      localStorageMock.getItem.mockReturnValueOnce('existing-token');

      // Mock auth check (token exists, fetch user)
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('test@example.com');
      });
    });

    it('clears invalid token and sets user to null', async () => {
      // Set invalid token in localStorage
      localStorageMock.setItem('token', 'invalid-token');
      localStorageMock.getItem.mockReturnValueOnce('invalid-token');

      // Mock auth check (token invalid)
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ detail: 'Invalid token' }),
        })
      );

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
      });

      expect(screen.getByTestId('user')).toHaveTextContent('no-user');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
    });
  });

  describe('Login', () => {
    it('stores token and sets user on successful login', async () => {
      // Initial state - no token
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
      });

      // Mock login success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTokenResponse),
        })
      );

      // Mock fetch user success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      // Trigger login
      await act(async () => {
        screen.getByText('Login').click();
      });

      await waitFor(() => {
        expect(localStorageMock.setItem).toHaveBeenCalledWith('token', mockTokenResponse.access_token);
      });

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('test@example.com');
      });

      expect(mockPush).toHaveBeenCalledWith('/');
    });

    it('throws error on invalid credentials', async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
      });

      // Mock login failure
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ detail: '이메일 또는 비밀번호가 올바르지 않습니다.' }),
        })
      );

      // Login should throw error
      await expect(async () => {
        await act(async () => {
          screen.getByText('Login').click();
        });
      }).rejects.toThrow();
    });
  });

  describe('Logout', () => {
    it('clears token and redirects to login page', async () => {
      // Set initial token
      localStorageMock.setItem('token', 'existing-token');
      localStorageMock.getItem.mockReturnValueOnce('existing-token');

      // Mock initial auth check
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('test@example.com');
      });

      // Trigger logout
      await act(async () => {
        screen.getByText('Logout').click();
      });

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
      expect(screen.getByTestId('user')).toHaveTextContent('no-user');
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  describe('Register', () => {
    it('registers and auto-logs in user', async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
      });

      // Mock register success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          status: 201,
          json: () => Promise.resolve(mockUser),
        })
      );

      // Mock auto-login success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTokenResponse),
        })
      );

      // Mock fetch user success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      // Trigger register
      await act(async () => {
        screen.getByText('Register').click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('test@example.com');
      });

      expect(mockPush).toHaveBeenCalledWith('/');
    });

    it('throws error on duplicate email/username', async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
      });

      // Mock register failure - duplicate
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 409,
          json: () => Promise.resolve({ detail: '이미 사용 중인 이메일 또는 사용자명입니다.' }),
        })
      );

      // Register should throw error
      await expect(async () => {
        await act(async () => {
          screen.getByText('Register').click();
        });
      }).rejects.toThrow();
    });
  });

  describe('Token storage', () => {
    it('retrieves token from localStorage on mount', async () => {
      localStorageMock.getItem.mockReturnValueOnce('stored-token');

      // Mock fetch user
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(localStorageMock.getItem).toHaveBeenCalledWith('token');
    });

    it('saves token to localStorage on login', async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('loading')).toHaveTextContent('not-loading');
      });

      // Mock login success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTokenResponse),
        })
      );

      // Mock fetch user success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      await act(async () => {
        screen.getByText('Login').click();
      });

      await waitFor(() => {
        expect(localStorageMock.setItem).toHaveBeenCalledWith('token', 'mock-jwt-token');
      });
    });

    it('removes token from localStorage on logout', async () => {
      localStorageMock.getItem.mockReturnValueOnce('existing-token');

      // Mock initial auth check
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('test@example.com');
      });

      await act(async () => {
        screen.getByText('Logout').click();
      });

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token');
    });
  });
});
