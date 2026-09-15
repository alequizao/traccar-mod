/*
 * Traccar Mod · Desenvolvido por Alequizao <alequizao.dev@gmail.com>
 * https://github.com/alequizao · © 2026 Alequizao. Todos os direitos reservados.
 */
import React, { useState } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { traccarService } from './services/traccarService';
import type { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);

  // Com Basic Auth, não há sessão para verificar no início.
  // O usuário sempre começará na tela de login.

  const handleLogin = async (username: string, password: string) => {
    const loggedInUser = await traccarService.login(username, password);
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    traccarService.logout();
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}

export default App;
