import { useAuth } from "@/hooks/use-auth"
import {useNavigate} from "react-router-dom";

export default function Avatar() {
  const { user } = useAuth();
  const navigate = useNavigate()

  const onClick = () => {
    navigate('/profile');
  }

  return (
    <div id="avatar" className="mx-1 my-2 flex items-center justify-between font-medium text-white">
      <div onClick={onClick} className="flex cursor-pointer items-center">
        <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-[#3b92bb]">
          <img src={user?.photo_url || "/avatar.png"} alt="Avatar" className="h-full w-full object-cover" />
        </div>
        <div className="px-2.5 text-[13px] font-medium">
          {user?.name}
        </div>
      </div>
      <div className="flex items-center">
        <div className="text-[13px]">
          {user?.balance?.toFixed(2)} <span>$</span>
        </div>
      </div>
    </div>
  );
}
