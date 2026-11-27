export type UserRole = 'admin' | 'user';

export interface User {
  id: number;
  name: string;
  username?: string;
  email: string;
  phone?: string;
  fullName?: string;
  avatar?: string;
  role: UserRole;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  data: {
    user: User;
    token: string;
    message?: string;
  };
  message?: string;
  success?: boolean;
}

export interface Feedback {
  id: number;
  message: string;
  createdAt: string;
  user: User;
  isRead: boolean;
  isResolved: boolean;
  response?: string;
}

export interface AdminFeedback extends Feedback {
  response?: string;
  respondedBy?: User;
  respondedAt?: string;
}

export interface FeedbackForm {
  message: string;
}

export interface FeedbackState {
  feedback: Feedback[];
  loading: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  statusCode: number;
  error: string;
}

export interface BaseAction {
  type: string;
  payload?: any;
}

export interface AsyncAction extends BaseAction {
  type: string;
  payload?: any;
  meta?: {
    arg: any;
    requestId: string;
    requestStatus: 'pending' | 'fulfilled' | 'rejected';
  };
  error?: any;
}

export interface UsersListResponse {
  success: boolean;
  data: User[];
  total: number;
  page: number;
  limit: number;
  totalPages?: number;
}

export interface UserOperation {
  type: 'block' | 'unblock' | 'delete' | 'changeRole';
  userId: number;
  newRole?: UserRole;
}

export interface FeedbackOperation {
  type: 'markAsRead' | 'markAsUnread' | 'resolve' | 'delete' | 'respond';
  feedbackId: number;
  response?: string;
}

export interface TableColumn<T> {
  id: keyof T;
  label: string;
  sortable: boolean;
  draggable: boolean;
  width?: number;
  minWidth?: number;
}

export interface TableState<T> {
  data: T[];
  filteredData: T[];
  columns: TableColumn<T>[];
  sortBy?: keyof T;
  sortDirection: 'asc' | 'desc';
  page: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
}

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    PROFILE: '/api/auth/profile',
  },
  USERS: {
    LIST: '/api/users',
    GET: '/api/users',
    UPDATE: '/api/users',
    DELETE: '/api/users',
    BLOCK: '/api/users/block',
    UNBLOCK: '/api/users/unblock',
  },
  FEEDBACK: {
    LIST: '/api/feedback',
    CREATE: '/api/feedback',
    UPDATE: '/api/feedback',
    DELETE: '/api/feedback',
    ADMIN_LIST: '/api/admin/feedback',
    RESPOND: '/api/admin/feedback/respond',
    MARK_READ: '/api/admin/feedback/mark-read',
  },
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
} as const;

export interface Lab {
  id: number;
  subtitle: string;
  goal: string;
  tasks: { title: string; text: string }[];
  extra?: { title: string; items: string[] };
  result: string;
}

export const labs: Lab[] = [
{
    id: 1,
    subtitle: 'Основы HTML/CSS',
    goal: 'Изучить основы HTML и CSS, создать статические веб-страницы с использованием современных стандартов веб-разработки.',
    tasks: [
      { title: 'HTML структура', text: 'Создать семантическую HTML разметку с использованием тегов header, nav, main, section, article, aside, footer.' },
      { title: 'CSS стилизация', text: 'Применить CSS для оформления страницы: цвета, шрифты, отступы, границы, тени.' },
      { title: 'Адаптивный дизайн', text: 'Использовать медиа-запросы для создания адаптивного дизайна под разные устройства.' },
      { title: 'Flexbox/Grid', text: 'Применить современные CSS технологии для создания гибких макетов.' },
    ],
    result: 'В результате выполнения работы создана современная адаптивная веб-страница, демонстрирующая владение основами HTML и CSS.',
  },
{
    id: 2,
    subtitle: 'JavaScript и DOM',
    goal: 'Изучить основы JavaScript и работу с DOM (Document Object Model) для создания интерактивных веб-страниц.',
    tasks: [
      { title: 'Основы JavaScript', text: 'Изучить синтаксис JavaScript: переменные, функции, условия, циклы, массивы, объекты.' },
      { title: 'Работа с DOM', text: 'Манипулировать элементами страницы: выбор, создание, изменение, удаление элементов.' },
      { title: 'Обработчики событий', text: 'Добавлять интерактивность через обработку событий: click, hover, submit, keypress.' },
      { title: 'Валидация форм', text: 'Создать систему валидации форм с проверкой данных и отображением ошибок.' },
    ],
    result: 'Создана интерактивная веб-страница с динамическим контентом, валидацией форм и обработкой пользовательских событий.',
  },
{
    id: 3,
    subtitle: 'React компоненты',
    goal: 'Изучить основы React и создание компонентов, работу с состоянием и пропсами, создание интерактивных пользовательских интерфейсов.',
    tasks: [
      { title: 'Функциональные компоненты', text: 'Создать функциональные React компоненты с использованием JSX синтаксиса.' },
      { title: 'Props и State', text: 'Изучить передачу данных через props и управление состоянием компонента через useState.' },
      { title: 'Обработка событий', text: 'Реализовать обработку пользовательских событий в React компонентах.' },
      { title: 'Условный рендеринг', text: 'Применить условный рендеринг и рендеринг списков элементов.' },
    ],
    result: 'Создана система интерактивных React компонентов, включающая форму обратной связи, список элементов и компоненты управления состоянием.',
  },
{
    id: 4,
    subtitle: 'Темы и хуки',
    goal: 'Изучить React хуки для управления состоянием, создание темной/светлой темы и создание кастомных хуков для переиспользования логики.',
    tasks: [
      { title: 'React Hooks', text: 'Изучить основные хуки: useState, useEffect, useContext, useReducer, useCallback, useMemo.' },
      { title: 'Темная тема', text: 'Реализовать переключение между светлой и темной темами с сохранением в localStorage.' },
      { title: 'Кастомные хуки', text: 'Создать собственные хуки для работы с API, формами и локальным хранилищем.' },
      { title: 'Побочные эффекты', text: 'Использовать useEffect для работы с API, таймерами и подписками.' },
    ],
    result: 'Создана система управления темами с кастомными хуками, реализовано переключение светлой/темной темы с сохранением пользовательских предпочтений.',
  },
{
    id: 5,
    subtitle: 'Состояние приложения',
    goal: 'Изучить управление состоянием React приложения с использованием Context API и создание глобального состояния для компонентов.',
    tasks: [
      { title: 'Context API', text: 'Создать контекст для глобального состояния приложения и провайдеры для передачи данных.' },
      { title: 'Управление пользователем', text: 'Реализовать систему аутентификации с глобальным состоянием пользователя.' },
      { title: 'Состояние настроек', text: 'Создать глобальные настройки приложения (тема, язык, уведомления).' },
      { title: 'Оптимизация рендеринга', text: 'Использовать мемоизацию и оптимизированные селекторы для предотвращения лишних рендеров.' },
    ],
    result: 'Создана система глобального состояния с аутентификацией пользователя, настройками приложения и оптимизированным рендерингом компонентов.',
  },
{
    id: 6,
    subtitle: 'Клиент-сервер архитектура',
    goal: 'Изучить создание клиент-серверных приложений с использованием React, Redux и REST API. Создать полноценное веб-приложение с серверной частью.',
    tasks: [
      { title: 'Backend сервер', text: 'Создать Express.js сервер с REST API для аутентификации и управления отзывами.' },
      { title: 'Redux интеграция', text: 'Интегрировать Redux Toolkit для управления состоянием и асинхронными операциями.' },
      { title: 'Аутентификация', text: 'Реализовать систему входа/регистрации с JWT токенами и защищенными маршрутами.' },
      { title: 'CRUD операции', text: 'Создать полноценную систему управления отзывами с созданием, чтением, обновлением и удалением.' },
    ],
    extra: {
      title: 'REST API эндпоинты',
      items: [
        'POST /api/auth/login - Аутентификация',
        'POST /api/auth/register - Регистрация',
        'GET /api/auth/profile - Профиль пользователя',
        'GET /api/feedback - Список отзывов',
        'POST /api/feedback - Создание отзыва',
        'DELETE /api/feedback/:id - Удаление отзыва',
      ],
    },
    result: 'Создано полноценное клиент-серверное приложение с аутентификацией, управлением отзывами и современной архитектурой.',
  },
{
    id: 7,
    subtitle: 'UI Kit и адаптивность',
    goal: 'Интегрировать UI Kit Material-UI в существующее приложение для создания адаптивного, современного и профессионального пользовательского интерфейса.',
    tasks: [
      { title: 'Header с навигацией', text: 'Создан Header с логотипом, навигацией по страницам и переключателем темы.' },
      { title: 'Drawer Menu', text: 'Скрываемое боковое меню со списком лабораторных работ, вызываемое из Header.' },
      { title: 'Адаптивный дизайн', text: 'Полная адаптивность под desktop, tablet и mobile устройства.' },
      { title: 'Темная тема', text: 'Переключение между светлой и темной темами с сохранением в localStorage.' },
    ],
    extra: {
      title: 'Выполненные требования',
      items: [
        'Material-UI - интеграция UI Kit',
        'Адаптивность - все устройства',
        'Темная тема - переключатель в Header',
        'Drawer Menu - скрываемое меню',
        'Профиль - стиль Material-UI',
        'Нижнее меню - быстрые действия',
      ],
    },
    result: 'Создано современное адаптивное приложение с профессиональным UI, демонстрирующее владение Material-UI и принципами адаптивного дизайна.',
  }
];
