import { useCallback, useEffect, useState } from 'react';

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL = rawApiBaseUrl
  ? rawApiBaseUrl.replace(/\/$/, '')
  : 'http://localhost:3001/api';

// 登录接口
export const login = async (phone: string, password: string, isAdmin: boolean) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ phone, password, isAdmin }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '登录失败');
  }

  return await response.json();
};

// 注册接口
export const register = async (name: string, phone: string, password: string) => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, phone, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '注册失败');
  }

  return await response.json();
};

// 通用请求方法
export const fetchApi = async (
  endpoint: string,
  method: string = 'GET',
  data?: any,
  token?: string
) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    method,
    headers,
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  if (!response.ok) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || '请求失败');
    }
    const text = await response.text().catch(() => '');
    throw new Error(text || '请求失败');
  }

  return await response.json();
};

// 自定义Hook，用于管理API请求状态
export const useApi = <T>(
  endpoint: string,
  method: string = 'GET',
  data?: any,
  token?: string
) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<T | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchApi(endpoint, method, data, token);
      setResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误');
    } finally {
      setLoading(false);
    }
  }, [endpoint, method, data, token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { loading, error, result, refetch: fetchData };
};
