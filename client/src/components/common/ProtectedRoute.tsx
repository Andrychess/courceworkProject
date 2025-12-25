import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useEffect, useState } from 'react'

export function ProtectedRoute() {
  const { user, isLoading, checkAuth } = useAuth();
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const verifyAuth = async () => {
      console.log('🛡️ ProtectedRoute - Начало проверки');
      
      // Для страниц анализа разрешаем доступ даже без авторизации
      if (window.location.pathname.startsWith('/analysis') || 
          window.location.pathname.startsWith('/classification')) {
        console.log('🔓 Разрешен доступ к анализу без авторизации');
        setAuthChecked(true);
        return;
      }
      
      if (!user && !isLoading) {
        try {
          const isAuthenticated = await checkAuth();
          console.log('✅ Результат проверки auth:', isAuthenticated);
          
          if (!isAuthenticated && window.location.pathname !== '/login') {
            console.log('🚫 Не авторизован, редирект на /login');
            // Даем небольшую задержку для UX
            setTimeout(() => {
              window.location.href = '/login';
            }, 100);
          } else {
            setAuthChecked(true);
          }
        } catch (error) {
          console.error('❌ Ошибка проверки авторизации:', error);
          setAuthChecked(true); // Все равно разрешаем доступ
        }
      } else if (user) {
        setAuthChecked(true);
      }
    };

    verifyAuth();
  }, [user, isLoading, checkAuth]);

  if (isLoading || !authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Для анализа пропускаем проверку пользователя
  if (window.location.pathname.startsWith('/analysis') || 
      window.location.pathname.startsWith('/classification')) {
    return <Outlet />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}