'use client';

// Token key constant (AuthContext와 동일하게 유지)
const TOKEN_KEY = 'token';

// API 에러 타입
export interface ApiError {
  status: number;
  message: string;
  detail?: string;
}

// 디버그 로그 함수 (개발 모드에서만 출력)
const debugLog = (message: string, data?: unknown) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[API Debug] ${message}`, data !== undefined ? data : '');
  }
};

// 토큰 관련 유틸리티 함수
export const tokenUtils = {
  get: (): string | null => {
    if (typeof window === 'undefined') return null;
    const token = localStorage.getItem(TOKEN_KEY);
    debugLog('Token retrieved:', token ? `${token.substring(0, 20)}...` : 'null');
    return token;
  },

  set: (token: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, token);
    debugLog('Token saved');
  },

  remove: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    debugLog('Token removed');
  },

  exists: (): boolean => {
    if (typeof window === 'undefined') return false;
    const exists = localStorage.getItem(TOKEN_KEY) !== null;
    debugLog('Token exists:', exists);
    return exists;
  },

  // 토큰 디버그 정보 출력
  debug: (): void => {
    if (typeof window === 'undefined') {
      console.log('[Token Debug] Running on server, localStorage not available');
      return;
    }
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      console.log('[Token Debug] Token exists');
      console.log('[Token Debug] Token length:', token.length);
      console.log('[Token Debug] Token preview:', `${token.substring(0, 30)}...`);

      // JWT 토큰인 경우 payload 디코딩 시도
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          console.log('[Token Debug] Token payload:', payload);
          if (payload.exp) {
            const expDate = new Date(payload.exp * 1000);
            const now = new Date();
            console.log('[Token Debug] Token expires:', expDate.toISOString());
            console.log('[Token Debug] Token expired:', expDate < now);
          }
        }
      } catch (e) {
        console.log('[Token Debug] Could not decode token payload');
      }
    } else {
      console.log('[Token Debug] No token found in localStorage');
    }
  },
};

// API 요청 옵션 타입
interface FetchOptions extends RequestInit {
  skipAuth?: boolean; // 인증 헤더 스킵 여부
}

// 401 에러 발생 시 호출될 콜백 (AuthContext에서 설정)
let onUnauthorizedCallback: (() => void) | null = null;

export const setOnUnauthorizedCallback = (callback: () => void) => {
  onUnauthorizedCallback = callback;
};

// 공통 API 호출 함수
export async function apiFetch<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { skipAuth = false, headers: customHeaders, ...restOptions } = options;

  // 기본 헤더 설정
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...customHeaders,
  };

  // 인증 헤더 추가 (skipAuth가 아닌 경우)
  if (!skipAuth) {
    const token = tokenUtils.get();
    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
      debugLog(`Request to ${endpoint} with auth token`);
    } else {
      debugLog(`Request to ${endpoint} without auth token (token not found)`);
    }
  }

  // Ensure trailing slash for FastAPI routes (except for specific resource IDs)
  let url = endpoint.startsWith('/api') ? endpoint : `/api${endpoint}`;

  // Add trailing slash if not present and not a specific resource (e.g., /projects/123)
  // Skip for endpoints with query strings or specific IDs
  if (!url.includes('?') && !url.match(/\/\d+$/)) {
    if (!url.endsWith('/')) {
      url += '/';
    }
  }

  debugLog(`Fetching: ${url}`);

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers,
    });

    debugLog(`Response status: ${response.status}`);

    // 401 Unauthorized 처리
    if (response.status === 401) {
      debugLog('Unauthorized error - clearing token and triggering logout');
      tokenUtils.remove();

      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }

      const error: ApiError = {
        status: 401,
        message: '인증이 만료되었습니다. 다시 로그인해주세요.',
      };
      throw error;
    }

    // 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    // 에러 응답 처리
    if (!response.ok) {
      let errorDetail = '';
      try {
        const errorData = await response.json();
        errorDetail = errorData.detail || errorData.message || '';
      } catch {
        // JSON 파싱 실패 시 무시
      }

      const error: ApiError = {
        status: response.status,
        message: getErrorMessage(response.status),
        detail: errorDetail,
      };

      debugLog('API Error:', error);
      throw error;
    }

    // 성공 응답
    const data = await response.json();
    debugLog('API Response:', data);
    return data;
  } catch (error) {
    // ApiError인 경우 그대로 throw
    if ((error as ApiError).status) {
      throw error;
    }

    // 네트워크 에러 등
    debugLog('Network Error:', error);
    const networkError: ApiError = {
      status: 0,
      message: '네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.',
    };
    throw networkError;
  }
}

// HTTP 상태 코드에 따른 에러 메시지
function getErrorMessage(status: number): string {
  switch (status) {
    case 400:
      return '잘못된 요청입니다.';
    case 401:
      return '인증이 만료되었습니다. 다시 로그인해주세요.';
    case 403:
      return '접근 권한이 없습니다.';
    case 404:
      return '요청한 리소스를 찾을 수 없습니다.';
    case 409:
      return '이미 존재하는 데이터입니다.';
    case 422:
      return '입력값을 확인해주세요.';
    case 500:
      return '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
    default:
      return '오류가 발생했습니다.';
  }
}

// 편의 함수들
export const api = {
  get: <T>(endpoint: string, options?: FetchOptions) =>
    apiFetch<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, data?: unknown, options?: FetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T>(endpoint: string, data?: unknown, options?: FetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T>(endpoint: string, data?: unknown, options?: FetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T>(endpoint: string, options?: FetchOptions) =>
    apiFetch<T>(endpoint, { ...options, method: 'DELETE' }),
};

export default api;
