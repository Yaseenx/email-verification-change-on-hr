import { Navigate } from 'react-router-dom';

// FIX #3: Simple ProtectedRoute using localStorage token check
const ProtectedRoute = ({ children }: any) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" />;
  }

  return children;
};

export { ProtectedRoute };
export default ProtectedRoute;
