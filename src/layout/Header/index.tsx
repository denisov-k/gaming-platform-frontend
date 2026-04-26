import Avatar from "@/components/Avatar";
import {ReactSVG} from "react-svg";
import { useState } from 'react';
import { cn } from "@/lib/utils";

import Arrow from '@/assets/images/arrow.svg';

const Index = () => {

  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggle = async () => {
	setIsCollapsed(!isCollapsed);
  }

  return (
    <div id="header" className="relative flex min-h-5 w-full flex-col justify-around p-[5px]">
		<div className={cn("flex flex-col", isCollapsed && "hidden")}>
		  <Avatar></Avatar>
		</div>
	  <div
      className="absolute left-1/2 right-1/2 top-[3px] hidden h-[14px] w-[30px] -translate-x-1/2 cursor-pointer"
      onClick={toggle}
    >
			<ReactSVG src={Arrow} className={cn("h-full w-full fill-[#564e44] rotate-180", isCollapsed && "rotate-0")} />
	  </div>
    </div>
  );
}

export default Index;
