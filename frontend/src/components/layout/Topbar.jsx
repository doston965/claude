import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const ROLE_COLORS = {
  admin: 'blue',
  clinician: 'green',
  receptionist: 'amber',
};

/**
 * Top bar showing the signed-in user, their role, and a logout button.
 */
export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
      <h1 className="text-base font-semibold text-slate-700 md:text-lg">
        Medical Records Management
      </h1>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-700">{user?.username}</p>
        </div>
        <Badge color={ROLE_COLORS[user?.role] || 'gray'}>{user?.role}</Badge>
        <Button variant="secondary" onClick={handleLogout}>
          Logout
        </Button>
      </div>
    </header>
  );
}
