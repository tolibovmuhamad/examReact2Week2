import { create } from 'zustand';
import axiosInstance, { injectLogout } from '../api/axiosInstance';
import {
  getToken,
  setToken,
  removeToken,
  getRefreshToken,
  setRefreshToken,
  removeRefreshToken,
} from '../utils/token';

// TYPES FROM AUTH STORE
export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (emailAddress: string, passwordPlain: string) => Promise<void>;
  register: (fullName: string, emailAddress: string, passwordPlain: string) => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
  updateProfile: (newFullName: string) => Promise<void>;
}

// TYPES FROM CONTACT STORE
export interface Contact {
  id: string;
  user_id: string;
  folder_id: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactState {
  contacts: Contact[];
  loading: boolean;
  fetchContacts: (folderId?: string) => Promise<void>;
  createContact: (contactDetails: {
    name: string;
    phone?: string;
    email?: string;
    note?: string;
    folder_id?: string | null;
  }) => Promise<Contact>;
  updateContact: (
    contactId: string,
    contactDetails: {
      name: string;
      phone?: string;
      email?: string;
      note?: string;
      folder_id?: string | null;
    }
  ) => Promise<Contact>;
  deleteContact: (contactId: string) => Promise<void>;
}

// TYPES FROM DEBT STORE
export interface Debt {
  id: string;
  user_id: string;
  contact_id: string;
  direction: 'they_owe_me' | 'i_owe_them';
  amount: number;
  currency: string;
  description: string | null;
  due_date: string | null;
  status: 'pending' | 'partial' | 'paid';
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  debt_id: string;
  user_id: string;
  amount: number;
  note: string | null;
  paid_at: string;
  created_at: string;
}

export interface UpcomingDueDebt {
  id: string;
  amount: number;
  currency: string;
  direction: 'they_owe_me' | 'i_owe_them';
  due_date: string | null;
  status: 'pending' | 'partial' | 'paid';
  contact_name: string;
}

export interface DashboardSummary {
  totals: {
    they_owe_me: number;
    i_owe_them: number;
  };
  outstanding: {
    they_owe_me: number;
    i_owe_them: number;
    net_balance: number;
  };
  counts: {
    pending: number;
    partial: number;
    paid: number;
    total: number;
  };
  contacts_count: number;
  upcoming_due: UpcomingDueDebt[];
}

export interface DebtState {
  debts: Debt[];
  loading: boolean;
  dashboardSummary: DashboardSummary | null;
  payments: { [debtId: string]: Payment[] };
  fetchDebts: (filters?: {
    status?: 'pending' | 'partial' | 'paid';
    contact_id?: string;
    direction?: 'they_owe_me' | 'i_owe_them';
  }) => Promise<void>;
  fetchSummary: () => Promise<void>;
  createDebt: (debtDetails: {
    contact_id: string;
    direction: 'they_owe_me' | 'i_owe_them';
    amount: number;
    currency?: string;
    description?: string;
    due_date?: string;
  }) => Promise<Debt>;
  updateDebt: (debtId: string, updatedFields: Partial<Debt>) => Promise<Debt>;
  deleteDebt: (debtId: string) => Promise<void>;
  fetchPayments: (debtId: string) => Promise<Payment[]>;
  addPayment: (
    debtId: string,
    paymentAmount: number,
    paymentNote?: string,
    paidAtDate?: string
  ) => Promise<{ payment: Payment; debt: Debt }>;
}

// TYPES FROM FOLDER STORE
export interface Folder {
  id: string;
  user_id: string;
  name: string;
  color: string | null;
  created_at: string;
  updated_at: string;
}

export interface FolderState {
  folders: Folder[];
  loading: boolean;
  fetchFolders: () => Promise<void>;
  createFolder: (folderName: string, folderColor?: string) => Promise<Folder>;
  updateFolder: (folderId: string, folderName: string, folderColor?: string) => Promise<Folder>;
  deleteFolder: (folderId: string) => Promise<void>;
}

// TYPES FROM THEME STORE
export type ThemeMode = 'light' | 'dark';

export interface ThemeState {
  mode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const getInitialTheme = (): ThemeMode => {
  const savedThemeMode = localStorage.getItem('theme-mode') as ThemeMode | null;
  if (savedThemeMode === 'light') return 'light';
  if (savedThemeMode === 'dark') return 'dark';
  const isBrowserEnvironment = typeof window !== 'undefined';
  const hasMatchMediaSupport = isBrowserEnvironment && window.matchMedia !== undefined;
  if (hasMatchMediaSupport) {
    const prefersLightTheme = window.matchMedia('(prefers-color-scheme: light)').matches;
    if (prefersLightTheme) return 'light';
  }
  return 'dark';
};

// ROOT STATE
export interface RootState {
  auth: AuthState;
  contacts: ContactState;
  debts: DebtState;
  folders: FolderState;
  theme: ThemeState;
}

export const useAppStore = create<RootState>((set, get) => {
  // Inject the unauthorized/401 logout callback into the Axios interceptor
  injectLogout(() => {
    set((state) => ({
      auth: {
        ...state.auth,
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      },
    }));
    removeToken();
    removeRefreshToken();
  });

  return {
    auth: {
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      loading: true,

      login: async (emailAddress, passwordPlain) => {
        set((state) => ({ auth: { ...state.auth, loading: true } }));
        try {
          const response = await axiosInstance.post('/api/auth/login', {
            email: emailAddress,
            password: passwordPlain,
          });
          const { user, accessToken, refreshToken } = response.data;
          setToken(accessToken);
          setRefreshToken(refreshToken);
          set((state) => ({
            auth: {
              ...state.auth,
              user,
              accessToken,
              refreshToken,
              isAuthenticated: true,
              loading: false,
            },
          }));
        } catch (error) {
          set((state) => ({ auth: { ...state.auth, loading: false } }));
          throw error;
        }
      },

      register: async (fullName, emailAddress, passwordPlain) => {
        set((state) => ({ auth: { ...state.auth, loading: true } }));
        try {
          const response = await axiosInstance.post('/api/auth/register', {
            name: fullName,
            email: emailAddress,
            password: passwordPlain,
          });
          const { user, accessToken, refreshToken } = response.data;
          setToken(accessToken);
          setRefreshToken(refreshToken);
          set((state) => ({
            auth: {
              ...state.auth,
              user,
              accessToken,
              refreshToken,
              isAuthenticated: true,
              loading: false,
            },
          }));
        } catch (error) {
          set((state) => ({ auth: { ...state.auth, loading: false } }));
          throw error;
        }
      },

      logout: async () => {
        let currentRefreshToken = get().auth.refreshToken;
        if (!currentRefreshToken) {
          currentRefreshToken = getRefreshToken();
        }
        set((state) => ({ auth: { ...state.auth, loading: true } }));
        try {
          if (currentRefreshToken) {
            await axiosInstance.post('/api/auth/logout', {
              refreshToken: currentRefreshToken,
            });
          }
        } catch (error) {
          console.error('Logout request failed on server', error);
        } finally {
          removeToken();
          removeRefreshToken();
          set((state) => ({
            auth: {
              ...state.auth,
              user: null,
              accessToken: null,
              refreshToken: null,
              isAuthenticated: false,
              loading: false,
            },
          }));
        }
      },

      initialize: async () => {
        const savedAccessToken = getToken();
        const savedRefreshToken = getRefreshToken();
        if (!savedAccessToken) {
          set((state) => ({ auth: { ...state.auth, loading: false } }));
          return;
        }
        try {
          set((state) => ({
            auth: {
              ...state.auth,
              accessToken: savedAccessToken,
              refreshToken: savedRefreshToken,
              loading: true,
            },
          }));
          const response = await axiosInstance.get('/api/users/me');
          set((state) => ({
            auth: {
              ...state.auth,
              user: response.data,
              isAuthenticated: true,
              loading: false,
            },
          }));
        } catch (error) {
          console.error('Token validation failed during initialization', error);
          removeToken();
          removeRefreshToken();
          set((state) => ({
            auth: {
              ...state.auth,
              user: null,
              accessToken: null,
              refreshToken: null,
              isAuthenticated: false,
              loading: false,
            },
          }));
        }
      },

      updateProfile: async (newFullName) => {
        const response = await axiosInstance.patch('/api/users/me', {
          name: newFullName,
        });
        set((state) => ({
          auth: {
            ...state.auth,
            user: response.data,
          },
        }));
      },
    },

    contacts: {
      contacts: [],
      loading: false,

      fetchContacts: async (folderId) => {
        set((state) => ({ contacts: { ...state.contacts, loading: true } }));
        try {
          let params = undefined;
          if (folderId) {
            params = { folder_id: folderId };
          }
          const response = await axiosInstance.get('/api/contacts', { params });
          set((state) => ({
            contacts: {
              ...state.contacts,
              contacts: response.data,
              loading: false,
            },
          }));
        } catch (error) {
          set((state) => ({ contacts: { ...state.contacts, loading: false } }));
          throw error;
        }
      },

      createContact: async (contactDetails) => {
        set((state) => ({ contacts: { ...state.contacts, loading: true } }));
        try {
          const requestPayload: Record<string, string | null> = {
            name: contactDetails.name,
          };
          if (contactDetails.phone) requestPayload.phone = contactDetails.phone;
          if (contactDetails.email) requestPayload.email = contactDetails.email;
          if (contactDetails.note) requestPayload.note = contactDetails.note;
          if (contactDetails.folder_id) requestPayload.folder_id = contactDetails.folder_id;

          const response = await axiosInstance.post('/api/contacts', requestPayload);
          const newContact = response.data;
          set((state) => ({
            contacts: {
              ...state.contacts,
              contacts: [...state.contacts.contacts, newContact],
              loading: false,
            },
          }));
          return newContact;
        } catch (error) {
          set((state) => ({ contacts: { ...state.contacts, loading: false } }));
          throw error;
        }
      },

      updateContact: async (contactId, contactDetails) => {
        set((state) => ({ contacts: { ...state.contacts, loading: true } }));
        try {
          const requestPayload: Record<string, string | null> = {
            name: contactDetails.name,
          };
          requestPayload.phone = contactDetails.phone || null;
          requestPayload.email = contactDetails.email || null;
          requestPayload.note = contactDetails.note || null;
          requestPayload.folder_id = contactDetails.folder_id || null;

          const response = await axiosInstance.patch(`/api/contacts/${contactId}`, requestPayload);
          const updatedContact = response.data;
          set((state) => ({
            contacts: {
              ...state.contacts,
              contacts: state.contacts.contacts.map((c) =>
                c.id === contactId ? updatedContact : c
              ),
              loading: false,
            },
          }));
          return updatedContact;
        } catch (error) {
          set((state) => ({ contacts: { ...state.contacts, loading: false } }));
          throw error;
        }
      },

      deleteContact: async (contactId) => {
        set((state) => ({ contacts: { ...state.contacts, loading: true } }));
        try {
          await axiosInstance.delete(`/api/contacts/${contactId}`);
          set((state) => ({
            contacts: {
              ...state.contacts,
              contacts: state.contacts.contacts.filter((c) => c.id !== contactId),
              loading: false,
            },
          }));
        } catch (error) {
          set((state) => ({ contacts: { ...state.contacts, loading: false } }));
          throw error;
        }
      },
    },

    debts: {
      debts: [],
      loading: false,
      dashboardSummary: null,
      payments: {},

      fetchDebts: async (filters) => {
        set((state) => ({ debts: { ...state.debts, loading: true } }));
        try {
          const response = await axiosInstance.get('/api/debts', { params: filters });
          set((state) => ({
            debts: {
              ...state.debts,
              debts: response.data,
              loading: false,
            },
          }));
        } catch (error) {
          set((state) => ({ debts: { ...state.debts, loading: false } }));
          throw error;
        }
      },

      fetchSummary: async () => {
        try {
          const response = await axiosInstance.get('/api/dashboard/summary');
          set((state) => ({
            debts: {
              ...state.debts,
              dashboardSummary: response.data,
            },
          }));
        } catch (error) {
          console.error('Failed to fetch dashboard summary', error);
          throw error;
        }
      },

      createDebt: async (debtDetails) => {
        set((state) => ({ debts: { ...state.debts, loading: true } }));
        try {
          const requestPayload: Record<string, string | number> = {
            contact_id: debtDetails.contact_id,
            direction: debtDetails.direction,
            amount: Number(debtDetails.amount),
            currency: debtDetails.currency || 'TJS',
          };
          if (debtDetails.description) requestPayload.description = debtDetails.description;
          if (debtDetails.due_date) requestPayload.due_date = debtDetails.due_date;

          const response = await axiosInstance.post('/api/debts', requestPayload);
          const newDebt = response.data;

          set((state) => ({
            debts: {
              ...state.debts,
              debts: [...state.debts.debts, newDebt],
              loading: false,
            },
          }));

          // Trigger dashboard summary refresh asynchronously
          get().debts.fetchSummary().catch((error) => {
            console.error('Asynchronous summary refresh failed', error);
          });

          return newDebt;
        } catch (error) {
          set((state) => ({ debts: { ...state.debts, loading: false } }));
          throw error;
        }
      },

      updateDebt: async (debtId, updatedFields) => {
        set((state) => ({ debts: { ...state.debts, loading: true } }));
        try {
          const response = await axiosInstance.patch(`/api/debts/${debtId}`, updatedFields);
          const updatedDebt = response.data;

          set((state) => ({
            debts: {
              ...state.debts,
              debts: state.debts.debts.map((d) => (d.id === debtId ? updatedDebt : d)),
              loading: false,
            },
          }));

          get().debts.fetchSummary().catch((error) => {
            console.error('Asynchronous summary refresh failed', error);
          });

          return updatedDebt;
        } catch (error) {
          set((state) => ({ debts: { ...state.debts, loading: false } }));
          throw error;
        }
      },

      deleteDebt: async (debtId) => {
        set((state) => ({ debts: { ...state.debts, loading: true } }));
        try {
          await axiosInstance.delete(`/api/debts/${debtId}`);
          set((state) => ({
            debts: {
              ...state.debts,
              debts: state.debts.debts.filter((d) => d.id !== debtId),
              loading: false,
            },
          }));

          get().debts.fetchSummary().catch((error) => {
            console.error('Asynchronous summary refresh failed', error);
          });
        } catch (error) {
          set((state) => ({ debts: { ...state.debts, loading: false } }));
          throw error;
        }
      },

      fetchPayments: async (debtId) => {
        try {
          const response = await axiosInstance.get(`/api/debts/${debtId}/payments`);
          const paymentsList = response.data;
          set((state) => ({
            debts: {
              ...state.debts,
              payments: {
                ...state.debts.payments,
                [debtId]: paymentsList,
              },
            },
          }));
          return paymentsList;
        } catch (error) {
          console.error(`Failed to fetch payments for debt ${debtId}`, error);
          throw error;
        }
      },

      addPayment: async (debtId, paymentAmount, paymentNote, paidAtDate) => {
        const requestPayload: Record<string, string | number> = {
          amount: Number(paymentAmount),
        };
        if (paymentNote) requestPayload.note = paymentNote;
        if (paidAtDate) requestPayload.paid_at = paidAtDate;

        const response = await axiosInstance.post(`/api/debts/${debtId}/payments`, requestPayload);
        const { payment, debt } = response.data;

        set((state) => {
          const existingPayments = state.debts.payments[debtId] || [];
          return {
            debts: {
              ...state.debts,
              debts: state.debts.debts.map((d) => (d.id === debtId ? debt : d)),
              payments: {
                ...state.debts.payments,
                [debtId]: [...existingPayments, payment],
              },
            },
          };
        });

        get().debts.fetchSummary().catch((error) => {
          console.error('Asynchronous summary refresh failed', error);
        });

        return { payment, debt };
      },
    },

    folders: {
      folders: [],
      loading: false,

      fetchFolders: async () => {
        set((state) => ({ folders: { ...state.folders, loading: true } }));
        try {
          const response = await axiosInstance.get('/api/folders');
          set((state) => ({
            folders: {
              ...state.folders,
              folders: response.data,
              loading: false,
            },
          }));
        } catch (error) {
          set((state) => ({ folders: { ...state.folders, loading: false } }));
          throw error;
        }
      },

      createFolder: async (folderName, folderColor) => {
        set((state) => ({ folders: { ...state.folders, loading: true } }));
        try {
          const response = await axiosInstance.post('/api/folders', {
            name: folderName,
            color: folderColor,
          });
          const newFolder = response.data;
          set((state) => ({
            folders: {
              ...state.folders,
              folders: [...state.folders.folders, newFolder],
              loading: false,
            },
          }));
          return newFolder;
        } catch (error) {
          set((state) => ({ folders: { ...state.folders, loading: false } }));
          throw error;
        }
      },

      updateFolder: async (folderId, folderName, folderColor) => {
        set((state) => ({ folders: { ...state.folders, loading: true } }));
        try {
          const response = await axiosInstance.patch(`/api/folders/${folderId}`, {
            name: folderName,
            color: folderColor,
          });
          const updatedFolder = response.data;
          set((state) => ({
            folders: {
              ...state.folders,
              folders: state.folders.folders.map((f) =>
                f.id === folderId ? updatedFolder : f
              ),
              loading: false,
            },
          }));
          return updatedFolder;
        } catch (error) {
          set((state) => ({ folders: { ...state.folders, loading: false } }));
          throw error;
        }
      },

      deleteFolder: async (folderId) => {
        set((state) => ({ folders: { ...state.folders, loading: true } }));
        try {
          await axiosInstance.delete(`/api/folders/${folderId}`);
          set((state) => ({
            folders: {
              ...state.folders,
              folders: state.folders.folders.filter((f) => f.id !== folderId),
              loading: false,
            },
          }));
        } catch (error) {
          set((state) => ({ folders: { ...state.folders, loading: false } }));
          throw error;
        }
      },
    },

    theme: {
      mode: getInitialTheme(),

      toggleTheme: () => {
        set((state) => {
          const nextThemeMode: ThemeMode = state.theme.mode === 'dark' ? 'light' : 'dark';
          localStorage.setItem('theme-mode', nextThemeMode);
          return {
            theme: {
              ...state.theme,
              mode: nextThemeMode,
            },
          };
        });
      },

      setThemeMode: (newMode) => {
        localStorage.setItem('theme-mode', newMode);
        set((state) => ({
          theme: {
            ...state.theme,
            mode: newMode,
          },
        }));
      },
    },
  };
});

export function useAuthStore(): AuthState;
export function useAuthStore<U>(selector: (state: AuthState) => U): U;
export function useAuthStore<U>(selector?: (state: AuthState) => U) {
  return useAppStore((state) => (selector ? selector(state.auth) : (state.auth as unknown as U)));
}

export function useContactStore(): ContactState;
export function useContactStore<U>(selector: (state: ContactState) => U): U;
export function useContactStore<U>(selector?: (state: ContactState) => U) {
  return useAppStore((state) => (selector ? selector(state.contacts) : (state.contacts as unknown as U)));
}

export function useDebtStore(): DebtState;
export function useDebtStore<U>(selector: (state: DebtState) => U): U;
export function useDebtStore<U>(selector?: (state: DebtState) => U) {
  return useAppStore((state) => (selector ? selector(state.debts) : (state.debts as unknown as U)));
}

export function useFolderStore(): FolderState;
export function useFolderStore<U>(selector: (state: FolderState) => U): U;
export function useFolderStore<U>(selector?: (state: FolderState) => U) {
  return useAppStore((state) => (selector ? selector(state.folders) : (state.folders as unknown as U)));
}

export function useThemeStore(): ThemeState;
export function useThemeStore<U>(selector: (state: ThemeState) => U): U;
export function useThemeStore<U>(selector?: (state: ThemeState) => U) {
  return useAppStore((state) => (selector ? selector(state.theme) : (state.theme as unknown as U)));
}
