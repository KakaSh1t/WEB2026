import {
  Feedback,
  FeedbackForm,
  ApiResponse,
  API_ENDPOINTS
} from '../types';
import api from './authService';

export const feedbackService = {

  getFeedback: async (): Promise<ApiResponse<Feedback[]>> => {
    const response = await api.get(API_ENDPOINTS.FEEDBACK.LIST);
    return response.data;
  },

  createFeedback: async (feedbackData: FeedbackForm): Promise<ApiResponse<Feedback>> => {
    const response = await api.post(API_ENDPOINTS.FEEDBACK.CREATE, feedbackData);
    return response.data;
  },

  deleteFeedback: async (id: number): Promise<ApiResponse<Feedback>> => {
    const response = await api.delete(`${API_ENDPOINTS.FEEDBACK.DELETE}/${id}`);
    return response.data;
  },
};

export const feedbackUtils = {

  formatDate: (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  validateFeedbackForm: (data: FeedbackForm): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (!data.message.trim()) {
      errors.push('Сообщение обязательно для заполнения');
    } else if (data.message.trim().length < 10) {
      errors.push('Сообщение должно содержать минимум 10 символов');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },
};
