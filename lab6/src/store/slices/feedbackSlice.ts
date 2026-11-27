import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Feedback, FeedbackForm, FeedbackState } from '../../types';
import { feedbackService } from '../../services/feedbackService';

const initialState: FeedbackState = {
  feedback: [],
  loading: false,
  isLoading: false,
  error: null,
};

export const fetchFeedback = createAsyncThunk(
  'feedback/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await feedbackService.getFeedback();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка загрузки отзывов');
    }
  }
);

export const createFeedback = createAsyncThunk(
  'feedback/create',
  async (feedbackData: FeedbackForm, { rejectWithValue }) => {
    try {
      const response = await feedbackService.createFeedback(feedbackData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка создания отзыва');
    }
  }
);

export const deleteFeedback = createAsyncThunk(
  'feedback/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await feedbackService.deleteFeedback(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Ошибка удаления отзыва');
    }
  }
);

const feedbackSlice = createSlice({
  name: 'feedback',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addFeedbackToList: (state, action: PayloadAction<Feedback>) => {
      state.feedback.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(fetchFeedback.pending, (state) => {
        state.loading = true;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeedback.fulfilled, (state, action) => {
        state.loading = false;
        state.isLoading = false;
        state.feedback = action.payload;
      })
      .addCase(fetchFeedback.rejected, (state, action) => {
        state.loading = false;
        state.isLoading = false;
        state.error = action.payload as string;
      })

      .addCase(createFeedback.pending, (state) => {
        state.loading = true;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createFeedback.fulfilled, (state, action) => {
        state.loading = false;
        state.isLoading = false;
        state.feedback.unshift(action.payload);
      })
      .addCase(createFeedback.rejected, (state, action) => {
        state.loading = false;
        state.isLoading = false;
        state.error = action.payload as string;
      })

      .addCase(deleteFeedback.pending, (state) => {
        state.loading = true;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteFeedback.fulfilled, (state, action) => {
        state.loading = false;
        state.isLoading = false;
        state.feedback = state.feedback.filter(item => item.id !== action.payload);
      })
      .addCase(deleteFeedback.rejected, (state, action) => {
        state.loading = false;
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, addFeedbackToList } = feedbackSlice.actions;
export default feedbackSlice.reducer;
