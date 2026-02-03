import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '@/app/login/page';
import { AuthProvider } from '@/contexts/AuthContext';
import { createMockFetch, mockTokenResponse, mockUser } from '../mocks/handlers';
import { mockPush } from '../setupTests';

// Wrapper component for tests
const renderWithAuth = (component: React.ReactNode) => {
  return render(<AuthProvider>{component}</AuthProvider>);
};

describe('LoginPage', () => {
  let mockFetchInstance: ReturnType<typeof createMockFetch>;

  beforeEach(() => {
    mockFetchInstance = createMockFetch();
    global.fetch = mockFetchInstance.mockFetch;

    // Mock initial auth check (no token)
    mockFetchInstance.mockFetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ detail: 'Not authenticated' }),
      })
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Form Rendering', () => {
    it('renders login form with all required elements', async () => {
      renderWithAuth(<LoginPage />);

      // Wait for auth loading to complete
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: '로그인' })).toBeInTheDocument();
      });

      // Check form elements
      expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      expect(screen.getByLabelText('비밀번호')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '로그인' })).toBeInTheDocument();

      // Check navigation links
      expect(screen.getByText('회원가입')).toBeInTheDocument();
      expect(screen.getByText('홈으로 돌아가기')).toBeInTheDocument();
    });

    it('renders email input with correct attributes', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        const emailInput = screen.getByLabelText('이메일');
        expect(emailInput).toHaveAttribute('type', 'email');
        expect(emailInput).toHaveAttribute('name', 'email');
        expect(emailInput).toHaveAttribute('placeholder', 'example@email.com');
      });
    });

    it('renders password input with correct attributes', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        const passwordInput = screen.getByLabelText('비밀번호');
        expect(passwordInput).toHaveAttribute('type', 'password');
        expect(passwordInput).toHaveAttribute('name', 'password');
      });
    });
  });

  describe('Form Validation', () => {
    it('shows error when email is empty', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: '로그인' })).toBeInTheDocument();
      });

      const submitButton = screen.getByRole('button', { name: '로그인' });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('이메일을 입력해주세요.')).toBeInTheDocument();
      });
    });

    it('shows error when email format is invalid', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText('이메일');
      const submitButton = screen.getByRole('button', { name: '로그인' });

      await userEvent.type(emailInput, 'invalidemail');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('올바른 이메일 형식을 입력해주세요.')).toBeInTheDocument();
      });
    });

    it('shows error when password is empty', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText('이메일');
      const submitButton = screen.getByRole('button', { name: '로그인' });

      await userEvent.type(emailInput, 'test@example.com');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('비밀번호를 입력해주세요.')).toBeInTheDocument();
      });
    });

    it('clears error message when user starts typing', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: '로그인' })).toBeInTheDocument();
      });

      const submitButton = screen.getByRole('button', { name: '로그인' });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('이메일을 입력해주세요.')).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText('이메일');
      await userEvent.type(emailInput, 't');

      await waitFor(() => {
        expect(screen.queryByText('이메일을 입력해주세요.')).not.toBeInTheDocument();
      });
    });
  });

  describe('Login Success', () => {
    it('redirects to home page on successful login', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '로그인' });

      await userEvent.type(emailInput, 'test@example.com');
      await userEvent.type(passwordInput, 'password123');

      // Mock login API success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTokenResponse),
        })
      );

      // Mock get user API success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/');
      });
    });

    it('stores token in localStorage on successful login', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '로그인' });

      await userEvent.type(emailInput, 'test@example.com');
      await userEvent.type(passwordInput, 'password123');

      // Mock login API success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTokenResponse),
        })
      );

      // Mock get user API success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(localStorage.setItem).toHaveBeenCalledWith('token', mockTokenResponse.access_token);
      });
    });

    it('shows loading state during login', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '로그인' });

      await userEvent.type(emailInput, 'test@example.com');
      await userEvent.type(passwordInput, 'password123');

      // Mock slow API response
      mockFetchInstance.mockFetch.mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  json: () => Promise.resolve(mockTokenResponse),
                }),
              100
            )
          )
      );

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('로그인 중...')).toBeInTheDocument();
      });
    });
  });

  describe('Login Failure', () => {
    it('shows error message on invalid credentials', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '로그인' });

      await userEvent.type(emailInput, 'wrong@example.com');
      await userEvent.type(passwordInput, 'wrongpassword');

      // Mock login API failure
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ detail: '이메일 또는 비밀번호가 올바르지 않습니다.' }),
        })
      );

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('이메일 또는 비밀번호가 올바르지 않습니다.')).toBeInTheDocument();
      });
    });

    it('shows network error message on connection failure', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '로그인' });

      await userEvent.type(emailInput, 'test@example.com');
      await userEvent.type(passwordInput, 'password123');

      // Mock network error
      mockFetchInstance.mockFetch.mockImplementationOnce(() => Promise.reject(new Error('Network error')));

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('서버와 연결할 수 없습니다. 잠시 후 다시 시도해주세요.')).toBeInTheDocument();
      });
    });

    it('disables form inputs while loading', async () => {
      renderWithAuth(<LoginPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      });

      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '로그인' });

      await userEvent.type(emailInput, 'test@example.com');
      await userEvent.type(passwordInput, 'password123');

      // Mock slow API response
      mockFetchInstance.mockFetch.mockImplementationOnce(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: false,
                  status: 401,
                  json: () => Promise.resolve({ detail: 'Error' }),
                }),
              100
            )
          )
      );

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(emailInput).toBeDisabled();
        expect(passwordInput).toBeDisabled();
        expect(submitButton).toBeDisabled();
      });
    });
  });
});
