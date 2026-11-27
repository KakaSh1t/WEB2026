import React from 'react';

const UserProfile = ({ user, onLogout }) => {
  const handleLogout = React.useCallback(() => {
    if (window.confirm('Вы уверены, что хотите выйти?')) {
      onLogout();
    }
  }, [onLogout]);

  return (
    <div className="profile">
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontWeight: 'bold' }}>{user.name}</div>
        <div style={{ fontSize: '14px', color: '#ccc' }}>
          {user.role === 'admin' ? 'Администратор' : 'Пользователь'}
        </div>
        <div style={{ fontSize: '12px', color: '#aaa' }}>
          {user.email}
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="logout-btn"
        title="Выйти из системы"
      >
        Выйти
      </button>
    </div>
  );
};

export default UserProfile;
