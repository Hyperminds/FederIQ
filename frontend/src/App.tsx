import React from 'react';
import { useAuth } from './hooks/useAuth';
import { LoginForm } from './components/LoginForm';
import { DashboardView } from './components/DashboardView';

const App: React.FC = () => {
  const {
    username,
    setUsername,
    password,
    setPassword,
    loading,
    message,
    isLoggedIn,
    user,
    handleLogin,
    handleLogout
  } = useAuth();

  return isLoggedIn ? (
    <DashboardView user={user} onLogout={handleLogout} />
  ) : (
    <LoginForm
      username={username}
      setUsername={setUsername}
      password={password}
      setPassword={setPassword}
      loading={loading}
      message={message}
      onSubmit={handleLogin}
    />
  );
};

export default App;