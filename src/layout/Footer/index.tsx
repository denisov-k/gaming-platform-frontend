import Navigation from "@/components/Navigation";
import { cn } from "@/lib/utils";

const Index = ({ fixed = false }) => {


  return (
    <div id="footer" className={cn("flex w-full justify-around px-2 text-sm", fixed && "absolute bottom-0")}>
      <Navigation></Navigation>
    </div>
  );
}

export default Index;
