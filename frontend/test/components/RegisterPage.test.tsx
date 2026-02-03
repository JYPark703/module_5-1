import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegisterPage from '@/app/register/page';
import { AuthProvider } from '@/contexts/AuthContext';
import { createMockFetch, mockTokenResponse, mockUser } from '../mocks/handlers';
import { mockPush } from '../setupTests';

// Wrapper component for tests
const renderWithAuth = (component: React.ReactNode) => {
  return render(<AuthProvider>{component}</AuthProvider>);
};

describe('RegisterPage', () => {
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
    it('renders register form with all required elements', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: '회원가입' })).toBeInTheDocument();
      });

      // Check form elements
      expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      expect(screen.getByLabelText('이메일')).toBeInTheDocument();
      expect(screen.getByLabelText('비밀번호')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '회원가입' })).toBeInTheDocument();

      // Check navigation links
      expect(screen.getByText('로그인')).toBeInTheDocument();
      expect(screen.getByText('홈으로 돌아가기')).toBeInTheDocument();
    });

    it('renders username input with correct attributes', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        const usernameInput = screen.getByLabelText('사용자명');
        expect(usernameInput).toHaveAttribute('type', 'text');
        expect(usernameInput).toHaveAttribute('name', 'username');
      });
    });

    it('renders email input with correct attributes', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        const emailInput = screen.getByLabelText('이메일');
        expect(emailInput).toHaveAttribute('type', 'email');
        expect(emailInput).toHaveAttribute('name', 'email');
      });
    });

    it('renders password input with correct attributes', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        const passwordInput = screen.getByLabelText('비밀번호');
        expect(passwordInput).toHaveAttribute('type', 'password');
        expect(passwordInput).toHaveAttribute('name', 'password');
        expect(passwordInput).toHaveAttribute('placeholder', '6자 이상 입력하세요');
      });
    });
  });

  describe('Form Validation', () => {
    it('shows error when username is empty', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: '회원가입' })).toBeInTheDocument();
      });

      const submitButton = screen.getByRole('button', { name: '회원가입' });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('사용자명을 입력해주세요.')).toBeInTheDocument();
      });
    });

    it('shows error when username is less than 3 characters', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'ab');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('사용자명은 3자 이상이어야 합니다.')).toBeInTheDocument();
      });
    });

    it('shows error when email is empty', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'testuser');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('이메일을 입력해주세요.')).toBeInTheDocument();
      });
    });

    it('shows error when email format is invalid', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const emailInput = screen.getByLabelText('이메일');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'testuser');
      await userEvent.type(emailInput, 'invalidemail');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('올바른 이메일 형식을 입력해주세요.')).toBeInTheDocument();
      });
    });

    it('shows error when password is empty', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const emailInput = screen.getByLabelText('이메일');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'testuser');
      await userEvent.type(emailInput, 'test@example.com');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('비밀번호를 입력해주세요.')).toBeInTheDocument();
      });
    });

    it('shows error when password is less than 6 characters', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'testuser');
      await userEvent.type(emailInput, 'test@example.com');
      await userEvent.type(passwordInput, '12345');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('비밀번호는 6자 이상이어야 합니다.')).toBeInTheDocument();
      });
    });

    it('clears error message when user starts typing', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByRole('button', { name: '회원가입' })).toBeInTheDocument();
      });

      const submitButton = screen.getByRole('button', { name: '회원가입' });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('사용자명을 입력해주세요.')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      await userEvent.type(usernameInput, 't');

      await waitFor(() => {
        expect(screen.queryByText('사용자명을 입력해주세요.')).not.toBeInTheDocument();
      });
    });
  });

  describe('Registration Success', () => {
    it('redirects to home page on successful registration and auto-login', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'testuser');
      await userEvent.type(emailInput, 'test@example.com');
      await userEvent.type(passwordInput, 'password123');

      // Mock register API success
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          status: 201,
          json: () => Promise.resolve(mockUser),
        })
      );

      // Mock auto-login API success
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

    it('shows loading state during registration', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'testuser');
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
                  status: 201,
                  json: () => Promise.resolve(mockUser),
                }),
              100
            )
          )
      );

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('처리 중...')).toBeInTheDocument();
      });
    });
  });

  describe('Registration Failure', () => {
    it('shows error message on duplicate email/username', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'existinguser');
      await userEvent.type(emailInput, 'existing@example.com');
      await userEvent.type(passwordInput, 'password123');

      // Mock register API failure - duplicate
      mockFetchInstance.mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 409,
          json: () => Promise.resolve({ detail: '이미 사용 중인 이메일 또는 사용자명입니다.' }),
        })
      );

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('이미 사용 중인 이메일 또는 사용자명입니다.')).toBeInTheDocument();
      });
    });

    it('shows network error message on connection failure', async () => {
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'testuser');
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
      renderWithAuth(<RegisterPage />);

      await waitFor(() => {
        expect(screen.getByLabelText('사용자명')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('사용자명');
      const emailInput = screen.getByLabelText('이메일');
      const passwordInput = screen.getByLabelText('비밀번호');
      const submitButton = screen.getByRole('button', { name: '회원가입' });

      await userEvent.type(usernameInput, 'testuser');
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
                  status: 409,
                  json: () => Promise.resolve({ detail: 'Error' }),
                }),
              100
            )
          )
      );

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(usernameInput).toBeDisabled();
        expect(emailInput).toBeDisabled();
        expect(passwordInput).toBeDisabled();
        expect(submitButton).toBeDisabled();
      });
    });
  });
});
