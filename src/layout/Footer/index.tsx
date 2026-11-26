import Navigation from "@/components/Navigation";
import { cn } from "@/lib/utils";
import { appShellInsetClass } from "@/ui/app-styles";

const Index = ({ fixed = false }) => {


  return (
    // A fixed footer floats over full-screen content, so it keeps clear of
    // the phone's home indicator itself.
    <div className={cn(fixed && "app-safe-bottom absolute bottom-0 left-1/2 w-full -translate-x-1/2")}>
      <div id="footer" className={cn("flex w-full justify-around py-2 text-sm", appShellInsetClass)}>
        <Navigation></Navigation>
      </div>
    </div>
  );
}

export default Index;
