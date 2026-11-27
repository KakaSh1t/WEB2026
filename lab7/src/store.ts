import { configureStore, createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { authApi, errorMessage, feedbackApi } from './api';
import { AuthResponse, Feedback, LoginCredentials, RegisterCredentials, User } from './types';

/* ---------- auth ---------- */

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const res = await authApi.login(credentials);
      localStorage.setItem('token', res.data.token);
      return res;
    } catch (e) {
      return rejectWithValue(errorMessage(e, 'Ошибка входа'));
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (credentials: RegisterCredentials, { rejectWithValue }) => {
    try {
      const res = await authApi.register(credentials);
      localStorage.setItem('token', res.data.token);
      return res;
    } catch (e) {
      return rejectWithValue(errorMessage(e, 'Ошибка регистрации'));
    }
  }
);

export const checkAuthStatus = createAsyncThunk(
  'auth/check',
  async (_, { rejectWithValue }) => {
    if (!localStorage.getItem('token')) return rejectWithValue('Токен не найден');
    try {
      return await authApi.getProfile();
    } catch (e) {
      localStorage.removeItem('token');
      return rejectWithValue(errorMessage(e, 'Ошибка проверки авторизации'));
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (userData: Partial<User>, { rejectWithValue }) => {
    try {
      return await authApi.updateProfile(userData);
    } catch (e) {
      return rejectWithValue(errorMessage(e, 'Ошибка обновления профиля'));
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await authApi.logout();
  localStorage.removeItem('token');
});

const setSession = (s: AuthState, a: { payload: AuthResponse }) => {
  s.loading = false;
  s.user = a.payload.data.user;
  s.token = a.payload.data.token;
};

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: localStorage.getItem('token'),
    loading: false,
    error: null,
  } as AuthState,
  reducers: {
    clearError: (s) => {
      s.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(loginUser.fulfilled, setSession)
      .addCase(registerUser.fulfilled, setSession)
      .addCase(checkAuthStatus.pending, (s) => {
        s.loading = true;
      })
      .addCase(checkAuthStatus.fulfilled, (s, a) => {
        s.loading = false;
        s.user = a.payload.data;
      })
      .addCase(checkAuthStatus.rejected, (s) => {
        s.loading = false;
        s.user = null;
        s.token = null;
      })
      .addCase(updateProfile.fulfilled, (s, a) => {
        s.loading = false;
        s.user = a.payload.data;
      })
      .addCase(logoutUser.fulfilled, (s) => {
        s.user = null;
        s.token = null;
      })
      .addMatcher(isAnyOf(loginUser.pending, registerUser.pending, updateProfile.pending), (s) => {
        s.loading = true;
        s.error = null;
      })
      .addMatcher(
        isAnyOf(loginUser.rejected, registerUser.rejected, updateProfile.rejected),
        (s, a) => {
          s.loading = false;
          s.error = a.payload as string;
        }
      );
  },
});

/* ---------- feedback ---------- */

interface FeedbackState {
  items: Feedback[];
  loading: boolean;
  error: string | null;
}

export const fetchFeedback = createAsyncThunk('feedback/fetch', async (_, { rejectWithValue }) => {
  try {
    return (await feedbackApi.list()).data;
  } catch (e) {
    return rejectWithValue(errorMessage(e, 'Ошибка загрузки отзывов'));
  }
});

export const createFeedback = createAsyncThunk(
  'feedback/create',
  async (message: string, { rejectWithValue }) => {
    try {
      return (await feedbackApi.create(message)).data;
    } catch (e) {
      return rejectWithValue(errorMessage(e, 'Ошибка создания отзыва'));
    }
  }
);

export const deleteFeedback = createAsyncThunk(
  'feedback/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await feedbackApi.remove(id);
      return id;
    } catch (e) {
      return rejectWithValue(errorMessage(e, 'Ошибка удаления отзыва'));
    }
  }
);

const feedbackSlice = createSlice({
  name: 'feedback',
  initialState: { items: [], loading: false, error: null } as FeedbackState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchFeedback.pending, (s) => {
      s.loading = true;
      s.error = null;
    })
      .addCase(fetchFeedback.fulfilled, (s, a) => {
        s.loading = false;
        s.items = a.payload;
      })
      .addCase(fetchFeedback.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload as string;
      })
      .addCase(createFeedback.fulfilled, (s, a) => {
        s.items.unshift(a.payload);
      })
      .addCase(deleteFeedback.fulfilled, (s, a) => {
        s.items = s.items.filter((item) => item.id !== a.payload);
      });
  },
});

/* ---------- store ---------- */

export const store = configureStore({
  reducer: { auth: authSlice.reducer, feedback: feedbackSlice.reducer },
});

export const clearAuthError = authSlice.actions.clearError;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
