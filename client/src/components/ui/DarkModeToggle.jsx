import { HiMoon, HiSun } from "react-icons/hi2";
import { useDarkMode } from "../../hooks/useDarkMode";

const DarkModeToggle = () => {
  const { dark, toggle } = useDarkMode();

  return (
    <button
      onClick={toggle}
      className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-secondary/10 transition"
      aria-label="Toggle dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? (
        <HiSun className="text-secondary text-lg" />
      ) : (
        <HiMoon className="text-primary text-lg" />
      )}
    </button>
  );
};

export default DarkModeToggle;
