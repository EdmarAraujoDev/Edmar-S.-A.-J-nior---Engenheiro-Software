import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import type { PortfolioData, Profile } from '@/types/portfolio';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

export interface AuthUser {
  id: string;
  username: string;
}

export interface UploadedMediaAsset {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  category: string;
  createdAt: string;
}

interface PortfolioContextValue {
  data: PortfolioData | null;
  loading: boolean;
  error: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  toasts: ToastMessage[];
  notify: (type: ToastMessage['type'], text: string) => void;
  dismissToast: (id: string) => void;
  refresh: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (profile: Omit<Profile, 'id' | 'updatedAt'>) => Promise<void>;
  saveEntity: <T extends { id?: string }>(resource: string, item: T, isNew?: boolean) => Promise<T>;
  deleteEntity: (resource: string, id: string) => Promise<void>;
  uploadFile: (file: File, category?: string) => Promise<UploadedMediaAsset>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (type: ToastMessage['type'], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, text }]);
      setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast]
  );

  const refresh = useCallback(async () => {
    try {
      const [portfolio, authStatus] = await Promise.all([
        apiRequest<PortfolioData>('/api/portfolio'),
        apiRequest<{ authenticated: boolean; user: AuthUser | null }>('/api/auth/me'),
      ]);
      setData(portfolio);
      setUser(authStatus.authenticated ? authStatus.user : null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar dados do portfólio.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const login = useCallback(
    async (username: string, password: string) => {
      const res = await apiRequest<{ authenticated: boolean; user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      setUser(res.user);
      notify('success', `Bem-vindo, ${res.user.username}! Sessão administrativa ativa.`);
    },
    [notify]
  );

  const logout = useCallback(async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' });
    setUser(null);
    notify('info', 'Sessão administrativa encerrada.');
  }, [notify]);

  const updateProfile = useCallback(
    async (profile: Omit<Profile, 'id' | 'updatedAt'>) => {
      await apiRequest<Profile>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
      await refresh();
      notify('success', 'Perfil profissional atualizado com sucesso.');
    },
    [refresh, notify]
  );

  const saveEntity = useCallback(
    async <T extends { id?: string }>(resource: string, item: T, isNew = false): Promise<T> => {
      const hasId = Boolean(item.id && !isNew);
      const saved = await apiRequest<T>(hasId ? `/api/${resource}/${item.id}` : `/api/${resource}`, {
        method: hasId ? 'PUT' : 'POST',
        body: JSON.stringify(item),
      });
      await refresh();
      notify('success', 'Registro salvo com sucesso.');
      return saved;
    },
    [refresh, notify]
  );

  const deleteEntity = useCallback(
    async (resource: string, id: string) => {
      await apiRequest(`/api/${resource}/${id}`, { method: 'DELETE' });
      await refresh();
      notify('info', 'Registro removido.');
    },
    [refresh, notify]
  );

  const uploadFile = useCallback(
    async (file: File, category = 'general'): Promise<UploadedMediaAsset> => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', category);
      const asset = await apiRequest<UploadedMediaAsset>('/api/upload', {
        method: 'POST',
        body: formData,
      });
      notify('success', `Arquivo "${file.name}" enviado com sucesso.`);
      return asset;
    },
    [notify]
  );

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        error,
        user,
        isAuthenticated: Boolean(user),
        toasts,
        notify,
        dismissToast,
        refresh,
        login,
        logout,
        updateProfile,
        saveEntity,
        deleteEntity,
        uploadFile,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio deve ser utilizado dentro de PortfolioProvider');
  return ctx;
}
