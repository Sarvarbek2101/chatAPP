import { useAuth as useAuthContext } from '../contexts/AuthContext';

// Re-export the useAuth hook from context for consistency
const useAuth = useAuthContext;

export default useAuth;