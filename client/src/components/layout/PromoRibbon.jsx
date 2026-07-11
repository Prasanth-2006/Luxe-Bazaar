import { HiSparkles } from "react-icons/hi2";
import { FaTruckFast } from "react-icons/fa6";

const PromoRibbon = () => {
  return (
    <div className="bg-primary text-cream text-xs md:text-sm py-2 px-4 flex items-center justify-center gap-2 md:gap-6 flex-wrap text-center">
      <span className="flex items-center gap-1">
        <HiSparkles className="text-secondary" /> Flat 20% OFF on your first order
      </span>
      <span className="hidden md:inline text-secondary font-semibold tracking-wide">
        Use Code: LUXE20
      </span>
      <span className="flex items-center gap-1">
        <FaTruckFast className="text-secondary" /> Free delivery on premium picks
      </span>
    </div>
  );
};

export default PromoRibbon;
