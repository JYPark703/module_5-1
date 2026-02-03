/* eslint-disable @typescript-eslint/no-explicit-any */
declare const jest: {
  fn: () => jest.Mock;
};

declare namespace jest {
  interface Mock {
    mockImplementationOnce: (fn: () => Promise<any>) => void;
  }
}

// Mock API response types
export interface MockUser {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface MockTokenResponse {
  access_token: string;
  token_type: string;
}

// Mock data
export const mockUser: MockUser = {
  id: 1,
  username: 'testuser',
  email: 'test@example.com',
  created_at: '2024-01-01T00:00:00Z',
};

export const mockTokenResponse: MockTokenResponse = {
  access_token: 'mock-jwt-token',
  token_type: 'bearer',
};

// Mock fetch responses
export const createMockFetch = () => {
  const mockFetch = jest.fn();

  return {
    mockFetch,

    // Success responses
    mockLoginSuccess: () => {
      mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTokenResponse),
        })
      );
    },

    mockLoginFailure: (status: number = 401) => {
      mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status,
          json: () =>
            Promise.resolve({
              detail: status === 401 ? '이메일 또는 비밀번호가 올바르지 않습니다.' : '로그인에 실패했습니다.',
            }),
        })
      );
    },

    mockRegisterSuccess: () => {
      mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          status: 201,
          json: () => Promise.resolve(mockUser),
        })
      );
    },

    mockRegisterFailure: (status: number = 409) => {
      mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status,
          json: () =>
            Promise.resolve({
              detail: status === 409 ? '이미 사용 중인 이메일 또는 사용자명입니다.' : '회원가입에 실패했습니다.',
            }),
        })
      );
    },

    mockGetUserSuccess: () => {
      mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockUser),
        })
      );
    },

    mockGetUserFailure: () => {
      mockFetch.mockImplementationOnce(() =>
        Promise.resolve({
          ok: false,
          status: 401,
          json: () => Promise.resolve({ detail: 'Not authenticated' }),
        })
      );
    },

    mockNetworkError: () => {
      mockFetch.mockImplementationOnce(() => Promise.reject(new Error('Network error')));
    },
  };
};
