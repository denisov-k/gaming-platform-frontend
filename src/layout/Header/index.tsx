import Avatar from "@/components/Avatar";
import { ChevronDown } from "lucide-react";
import { useState } from 'react';
import { cn } from "@/lib/utils";
import { appShellInsetClass } from "@/ui/app-styles";

const Index = () => {

  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggle = async () => {
	setIsCollapsed(!isCollapsed);
  }

  return (
    <div id="header" className={cn("relative flex w-full flex-col py-2", appShellInsetClass)}>
		<div className={cn("flex flex-col", isCollapsed && "hidden")}>
		  <Avatar></Avatar>
		</div>
	  <div
      className="absolute left-1/2 right-1/2 top-1 hidden h-[14px] w-[30px] -translate-x-1/2 cursor-pointer"
      onClick={toggle}
    >
			<ChevronDown className={cn("h-full w-full text-[var(--color-primary)] rotate-180", isCollapsed && "rotate-0")} />
	  </div>
    </div>
  );
}

export default Index;
