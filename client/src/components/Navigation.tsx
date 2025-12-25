// components/Navigation.tsx
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';

const Navigation = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const isStudent = user?.role === 'student';
  
  return (
    <nav>
      <ul className="flex space-x-4">
        <li><Link to="/dashboard">Главная</Link></li>
        
        {/* Показываем только если НЕ студент */}
        {!isStudent && (
          <>
            <li><Link to="/text-analysis">Анализ текста</Link></li>
            <li><Link to="/classification">Классификация</Link></li>
          </>
        )}
        
        <li><Link to="/profile">Профиль</Link></li>
      </ul>
    </nav>
  );
};