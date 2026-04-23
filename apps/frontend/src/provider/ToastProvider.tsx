import { useTheme } from "@/hooks/useTheme";
import { ToastContainer, Bounce } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function ToastProvider() {
  const getToastPosition = () => {
    return typeof window !== "undefined" && window.innerWidth <= 768
      ? "top-center"
      : "bottom-right";
  };

  const { resolvedTheme } = useTheme();

  return (
    <ToastContainer
      position={getToastPosition()} // Dynamically set position
      autoClose={4000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme={resolvedTheme}
      transition={Bounce}
    />
  );
}
