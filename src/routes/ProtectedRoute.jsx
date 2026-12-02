import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";

export default function ProtectedRoute({ children }) {
  const { user, isAdmin, loading, logout } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-stone-100">
        <Spinner className="h-6 w-6 text-stone-500" />
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  if (!isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center bg-stone-100 px-4">
        <div className="max-w-sm rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold">No admin access</h1>
          <p className="mt-2 text-sm text-stone-500">
            {user.email} is signed in but is not the store admin. Check <code>VITE_ADMIN_UID</code> in your .env.
          </p>
          <Button className="mt-6" variant="secondary" onClick={logout}>
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return children;
}
