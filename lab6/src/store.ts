import { configureStore, createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import {
  authApi,
  feedbackApi,
  getErrorMessage,
  Credentials,
  Feedback,
  RegisterData,
  User,
} from './api';

/* ---------- auth ---------- */

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
}

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: Credentials, { rejectWithValue }) => {
    try {
      const { user, token } = await authApi.login(credentials);
      localStorage.setItem('token', token);
      return user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Ошибка входа'));
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (data: RegisterData, { rejectWithValue }) => {
    try {
      const { user, token } = await authApi.register(data);
      localStorage.setItem('token', token);
      return user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Ошибка регистрации'));
    }
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (data: Partial<User>, { rejectWithValue }) => {
    try {
      return await authApi.updateProfile(data);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Ошибка обновления профиля'));
    }
  }
);

export const checkAuthStatus = createAsyncThunk(
  'auth/checkAuthStatus',
  async (_, { rejectWithValue }) => {
    try {
      return await authApi.getProfile();
    } catch (error: any) {
      if ([401, 403].includes(error?.response?.status)) localStorage.removeItem('token');
      return rejectWithValue(getErrorMessage(error, 'Ошибка проверки авторизации'));
    }
  },
  { condition: () => Boolean(localStorage.getItem('token')) }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await authApi.logout();
  localStorage.removeItem('token');
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, isLoading: false, error: null } as AuthState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkAuthStatus.rejected, (state) => {
        state.user = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      })
      .addMatcher(
        isAnyOf(loginUser.pending, registerUser.pending, updateProfile.pending),
        (state) => {
          state.isLoading = true;
          state.error = null;
        }
      )
      .addMatcher(
        isAnyOf(
          loginUser.fulfilled,
          registerUser.fulfilled,
          updateProfile.fulfilled,
          checkAuthStatus.fulfilled
        ),
        (state, action) => {
          state.isLoading = false;
          state.user = action.payload;
        }
      )
      .addMatcher(
        isAnyOf(loginUser.rejected, registerUser.rejected, updateProfile.rejected),
        (state, action) => {
          state.isLoading = false;
          state.error = action.payload as string;
        }
      );
  },
});

/* ---------- feedback ---------- */

interface FeedbackState {
  items: Feedback[];
  isLoading: boolean;
  error: string | null;
}

export const fetchFeedback = createAsyncThunk(
  'feedback/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await feedbackApi.getAll();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Ошибка загрузки отзывов'));
    }
  }
);

export const createFeedback = createAsyncThunk(
  'feedback/create',
  async (message: string, { rejectWithValue }) => {
    try {
      return await feedbackApi.create(message);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Ошибка создания отзыва'));
    }
  }
);

export const deleteFeedback = createAsyncThunk(
  'feedback/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await feedbackApi.remove(id);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Ошибка удаления отзыва'));
    }
  }
);

const feedbackSlice = createSlice({
  name: 'feedback',
  initialState: { items: [], isLoading: false, error: null } as FeedbackState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeedback.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(createFeedback.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(deleteFeedback.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      })
      .addMatcher(
        isAnyOf(fetchFeedback.pending, createFeedback.pending, deleteFeedback.pending),
        (state) => {
          state.isLoading = true;
          state.error = null;
        }
      )
      .addMatcher(
        isAnyOf(fetchFeedback.fulfilled, createFeedback.fulfilled, deleteFeedback.fulfilled),
        (state) => {
          state.isLoading = false;
        }
      )
      .addMatcher(
        isAnyOf(fetchFeedback.rejected, createFeedback.rejected, deleteFeedback.rejected),
        (state, action) => {
          state.isLoading = false;
          state.error = action.payload as string;
        }
      );
  },
});

/* ---------- store ---------- */

export const { clearError } = authSlice.actions;
export const clearFeedbackError = feedbackSlice.actions.clearError;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    feedback: feedbackSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
