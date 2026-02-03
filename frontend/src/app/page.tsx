'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

interface HealthStatus {
  status: string;
  message: string;
}

export default function Home() {
  const { user, loading: authLoading, logout } = useAuth();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setHealth(data);
        setLoading(false);
      })
      .catch(() => {
        setHealth({ status: 'error', message: '백엔드 연결 실패' });
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4">
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">
          Module 5
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Next.js + FastAPI + SQLite
        </p>

        {/* User Info Section */}
        <div className="border-t pt-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-3">
            사용자 정보
          </h2>
          {authLoading ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : user ? (
            <div className="bg-indigo-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-medium text-indigo-900">
                    안녕하세요, {user.username}님!
                  </p>
                  <p className="text-sm text-indigo-700 mt-1">{user.email}</p>
                </div>
                <button
                  onClick={logout}
                  className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  로그아웃
                </button>
              </div>
              <div className="flex flex-col gap-2 pt-4 border-t border-indigo-200">
                <Link
                  href="/dashboard"
                  className="px-4 py-2 bg-white text-indigo-600 text-sm font-medium rounded-lg hover:bg-indigo-100 transition-colors text-center"
                >
                  대시보드로 이동
                </Link>
                <div className="grid grid-cols-3 gap-2">
                  <Link
                    href="/projects"
                    className="px-3 py-2 bg-white text-indigo-600 text-xs font-medium rounded-lg hover:bg-indigo-100 transition-colors text-center"
                  >
                    프로젝트
                  </Link>
                  <Link
                    href="/schedules"
                    className="px-3 py-2 bg-white text-indigo-600 text-xs font-medium rounded-lg hover:bg-indigo-100 transition-colors text-center"
                  >
                    일정
                  </Link>
                  <Link
                    href="/calendar"
                    className="px-3 py-2 bg-white text-indigo-600 text-xs font-medium rounded-lg hover:bg-indigo-100 transition-colors text-center"
                  >
                    달력
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-600 mb-3">로그인하지 않음</p>
              <Link
                href="/login"
                className="inline-block px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
              >
                로그인하기
              </Link>
            </div>
          )}
        </div>

        {/* Backend Health Check Section */}
        <div className="border-t pt-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-3">
            백엔드 상태
          </h2>
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : (
            <div
              className={`p-4 rounded-lg ${
                health?.status === 'ok'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              <p className="font-medium">
                {health?.status === 'ok' ? '연결됨' : '연결 실패'}
              </p>
              <p className="text-sm mt-1">{health?.message}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
