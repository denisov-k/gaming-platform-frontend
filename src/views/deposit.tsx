import { useAuth } from "@/hooks/use-auth"
import { TopUpForm } from "@/components/TopUpForm/";
//import {useEffect} from "react";

export default function App() {
  const { user } = useAuth();

  return (
    <div className="h-screen w-full bg-purple-50/30 p-8">
      <div className="flex flex-col gap-4">
        <div>You're logged in as {JSON.stringify(user, null, 2)}</div>
        <TopUpForm></TopUpForm>
      </div>
    </div>
  )
}
