const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

app.use(helmet());
app.use(compression());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP'
});
app.use('/api/', limiter);

let users = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@example.com',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    isActive: true,
    lastLogin: new Date().toISOString(),
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 2,
    name: 'Regular User',
    email: 'user@example.com',
    password: bcrypt.hashSync('user123', 10),
    role: 'user',
    isActive: true,
    lastLogin: new Date().toISOString(),
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z'
  },

  ...Array.from({ length: 50 }, (_, i) => ({
    id: i + 3,
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    password: bcrypt.hashSync('password123', 10),
    role: i % 10 === 0 ? 'admin' : 'user',
    isActive: Math.random() > 0.2,
    lastLogin: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString()
  }))
];

let feedback = [
  {
    id: 1,
    message: 'Отличное приложение! Очень удобно использовать.',
    createdAt: '2024-01-15T10:30:00Z',
    user: users[1],
    isRead: false,
    isResolved: false
  },
  {
    id: 2,
    message: 'Нужно добавить больше функций для администраторов.',
    createdAt: '2024-01-16T14:20:00Z',
    user: users[1],
    isRead: true,
    isResolved: true,
    response: 'Спасибо за предложение! Мы рассмотрим добавление новых функций.',
    respondedBy: users[0],
    respondedAt: '2024-01-16T16:00:00Z'
  },

  ...Array.from({ length: 25 }, (_, i) => ({
    id: i + 3,
    message: `Обратная связь ${i + 1}: ${i % 3 === 0 ? 'Предложение' : i % 3 === 1 ? 'Жалоба' : 'Комплимент'}`,
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    user: users[Math.floor(Math.random() * users.length)],
    isRead: Math.random() > 0.5,
    isResolved: Math.random() > 0.7,
    ...(Math.random() > 0.7 ? {
      response: `Ответ на обращение ${i + 1}`,
      respondedBy: users[0],
      respondedAt: new Date().toISOString()
    } : {})
  }))
];

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Токен не предоставлен' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Недействительный токен' });
    }
    req.user = user;
    next();
  });
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ запрещен. Требуются права администратора' });
  }
  next();
};

const paginate = (array, page = 1, limit = 10) => {
  const pageNum = Math.max(parseInt(page) || 1, 1);
  const limitNum = Math.max(parseInt(limit) || 10, 1);
  const offset = (pageNum - 1) * limitNum;
  return {
    data: array.slice(offset, offset + limitNum),
    total: array.length,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(array.length / limitNum)
  };
};

app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email и пароль обязательны' });
  }

  const user = users.find(u => u.email === email);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Неверные учетные данные' });
  }

  if (!user.isActive) {
    return res.status(403).json({ message: 'Аккаунт заблокирован' });
  }

  user.lastLogin = new Date().toISOString();

  const token = generateToken(user);
  const { password: _, ...userWithoutPassword } = user;

  res.json({
    success: true,
    data: {
      user: userWithoutPassword,
      token
    },
    message: 'Вход выполнен успешно'
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Все поля обязательны' });
  }

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
  }

  const newUser = {
    id: Math.max(...users.map(u => u.id)) + 1,
    name,
    email,
    password: bcrypt.hashSync(password, 10),
    role: 'user',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  users.push(newUser);
  const token = generateToken(newUser);
  const { password: _, ...userWithoutPassword } = newUser;

  res.status(201).json({
    success: true,
    data: {
      user: userWithoutPassword,
      token
    },
    message: 'Регистрация успешна'
  });
});

app.get('/api/auth/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }

  const { password: _, ...userWithoutPassword } = user;
  res.json({
    success: true,
    data: userWithoutPassword
  });
});

app.put('/api/auth/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }

  const { name, fullName, email, phone } = req.body;

  if (email && email !== user.email) {
    if (users.find(u => u.email === email && u.id !== user.id)) {
      return res.status(400).json({ message: 'Email уже используется' });
    }
    user.email = email;
  }
  if (name) user.name = name;
  if (fullName !== undefined) user.fullName = fullName;
  if (phone !== undefined) user.phone = phone;
  user.updatedAt = new Date().toISOString();

  const { password: _, ...userWithoutPassword } = user;
  res.json({
    success: true,
    data: userWithoutPassword,
    message: 'Профиль обновлен'
  });
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: 'Выход выполнен успешно'
  });
});

app.get('/api/users', authenticateToken, requireAdmin, (req, res) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortDirection = 'desc',
    search = '',
    role = '',
    isActive = ''
  } = req.query;

  let filteredUsers = [...users];

  if (search) {
    filteredUsers = filteredUsers.filter(user =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (role) {
    filteredUsers = filteredUsers.filter(user => user.role === role);
  }

  if (isActive !== '') {
    filteredUsers = filteredUsers.filter(user =>
      user.isActive.toString() === isActive
    );
  }

  filteredUsers.sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    if (sortDirection === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const result = paginate(filteredUsers, page, limit);

  result.data = result.data.map(user => {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  });

  res.json({
    success: true,
    ...result
  });
});

app.put('/api/users/:id', authenticateToken, requireAdmin, (req, res) => {
  const userId = parseInt(req.params.id);
  const { role, isActive } = req.body;

  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }

  if (role && ['admin', 'user'].includes(role)) {
    user.role = role;
  }

  if (typeof isActive === 'boolean') {
    user.isActive = isActive;
  }

  user.updatedAt = new Date().toISOString();

  const { password, ...userWithoutPassword } = user;
  res.json({
    success: true,
    data: userWithoutPassword,
    message: 'Пользователь обновлен'
  });
});

app.delete('/api/users/:id', authenticateToken, requireAdmin, (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }

  if (userId === req.user.id) {
    return res.status(400).json({ message: 'Нельзя удалить свой собственный аккаунт' });
  }

  users.splice(userIndex, 1);

  res.json({
    success: true,
    message: 'Пользователь удален'
  });
});

app.post('/api/users/block/:id', authenticateToken, requireAdmin, (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }

  if (userId === req.user.id) {
    return res.status(400).json({ message: 'Нельзя заблокировать свой собственный аккаунт' });
  }

  user.isActive = false;
  user.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    message: 'Пользователь заблокирован'
  });
});

app.post('/api/users/unblock/:id', authenticateToken, requireAdmin, (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ message: 'Пользователь не найден' });
  }

  user.isActive = true;
  user.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    message: 'Пользователь разблокирован'
  });
});

app.get('/api/feedback', authenticateToken, (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  let userFeedback = feedback;
  if (req.user.role !== 'admin') {
    userFeedback = feedback.filter(f => f.user.id === req.user.id);
  }

  const result = paginate(userFeedback, page, limit);

  res.json({
    success: true,
    ...result
  });
});

app.post('/api/feedback', authenticateToken, (req, res) => {
  const { message } = req.body;

  if (!message || message.trim().length === 0) {
    return res.status(400).json({ message: 'Сообщение не может быть пустым' });
  }

  const newFeedback = {
    id: Math.max(0, ...feedback.map(f => f.id)) + 1,
    message: message.trim(),
    createdAt: new Date().toISOString(),
    user: users.find(u => u.id === req.user.id),
    isRead: false,
    isResolved: false
  };

  feedback.unshift(newFeedback);

  res.status(201).json({
    success: true,
    data: newFeedback,
    message: 'Обратная связь отправлена'
  });
});

app.delete('/api/feedback/:id', authenticateToken, (req, res) => {
  const feedbackId = parseInt(req.params.id);
  const feedbackIndex = feedback.findIndex(f => f.id === feedbackId);

  if (feedbackIndex === -1) {
    return res.status(404).json({ message: 'Обратная связь не найдена' });
  }

  if (req.user.role !== 'admin' && feedback[feedbackIndex].user.id !== req.user.id) {
    return res.status(403).json({ message: 'Можно удалять только свои отзывы' });
  }

  feedback.splice(feedbackIndex, 1);

  res.json({
    success: true,
    message: 'Обратная связь удалена'
  });
});

app.get('/api/admin/feedback', authenticateToken, requireAdmin, (req, res) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortDirection = 'desc',
    isRead = '',
    isResolved = ''
  } = req.query;

  let filteredFeedback = [...feedback];

  if (isRead !== '') {
    filteredFeedback = filteredFeedback.filter(f => f.isRead.toString() === isRead);
  }

  if (isResolved !== '') {
    filteredFeedback = filteredFeedback.filter(f => f.isResolved.toString() === isResolved);
  }

  filteredFeedback.sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    if (sortDirection === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const result = paginate(filteredFeedback, page, limit);

  res.json({
    success: true,
    ...result
  });
});

app.put('/api/admin/feedback/:id/respond', authenticateToken, requireAdmin, (req, res) => {
  const feedbackId = parseInt(req.params.id);
  const { response } = req.body;

  const feedbackItem = feedback.find(f => f.id === feedbackId);
  if (!feedbackItem) {
    return res.status(404).json({ message: 'Обратная связь не найдена' });
  }

  if (!response || response.trim().length === 0) {
    return res.status(400).json({ message: 'Ответ не может быть пустым' });
  }

  feedbackItem.response = response.trim();
  feedbackItem.respondedBy = users.find(u => u.id === req.user.id);
  feedbackItem.respondedAt = new Date().toISOString();

  res.json({
    success: true,
    data: feedbackItem,
    message: 'Ответ добавлен'
  });
});

app.put('/api/admin/feedback/:id/mark-read', authenticateToken, requireAdmin, (req, res) => {
  const feedbackId = parseInt(req.params.id);
  const { isRead } = req.body;

  const feedbackItem = feedback.find(f => f.id === feedbackId);
  if (!feedbackItem) {
    return res.status(404).json({ message: 'Обратная связь не найдена' });
  }

  feedbackItem.isRead = Boolean(isRead);

  res.json({
    success: true,
    message: 'Статус прочтения обновлен'
  });
});

app.delete('/api/admin/feedback/:id', authenticateToken, requireAdmin, (req, res) => {
  const feedbackId = parseInt(req.params.id);
  const feedbackIndex = feedback.findIndex(f => f.id === feedbackId);

  if (feedbackIndex === -1) {
    return res.status(404).json({ message: 'Обратная связь не найдена' });
  }

  feedback.splice(feedbackIndex, 1);

  res.json({
    success: true,
    message: 'Обратная связь удалена'
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Ошибка сервера' });
});

app.use('*', (req, res) => {
  res.status(404).json({ message: 'Маршрут не найден' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
