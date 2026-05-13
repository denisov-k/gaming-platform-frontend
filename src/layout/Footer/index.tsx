import Navigation from "@/components/Navigation";
import { cn } from "@/lib/utils";
import { appShellInsetClass } from "@/ui/app-styles";

const Index = ({ fixed = false }) => {


  return (
    <div id="footer" className={cn("flex w-full justify-around py-2 text-sm", appShellInsetClass, fixed && "absolute bottom-0 left-1/2 -translate-x-1/2")}>
      <Navigation></Navigation>
    </div>
  );
}

export default Index;
