import { useAuth } from "@/hooks/use-auth"
import './index.css';

export function Profile() {
  const { user } = useAuth();

  return (
    <div className="profile">You're logged in as {JSON.stringify(user, null, 2)}</div>
  );
}