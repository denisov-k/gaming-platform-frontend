// @ts-ignore
import { useAuth } from "@/hooks/use-auth"
import './index.css';

export function Profile() {
  const { user } = useAuth();

  return (
    <div className="overflow-auto">You're logged in as {JSON.stringify(user, null, 2)}</div>
  );
}