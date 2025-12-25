export const authTest = {
  // Быстрый вход для разработки
  quickLogin: async () => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: 'student@example.com',
          password: 'student123'
        })
      });
      
      const data = await response.json();
      console.log('🔑 Quick login result:', data);
      
      if (data.access_token) {
        localStorage.setItem('access_token', data.access_token);
        console.log('✅ Токен сохранен');
        return true;
      }
    } catch (error) {
      console.error('❌ Quick login failed:', error);
    }
    return false;
  },
  
  // Проверить текущий токен
  checkToken: () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      console.log('❌ Нет токена в localStorage');
      return false;
    }
    
    console.log('🔍 Проверка токена:');
    console.log('   • Длина:', token.length);
    console.log('   • Начинается с:', token.substring(0, 20));
    
    // Пробуем декодировать если это JWT
    if (token.split('.').length === 3) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('   • JWT payload:', payload);
      } catch (e) {
        console.log('   • Не JWT формат');
      }
    }
    
    return true;
  }
};