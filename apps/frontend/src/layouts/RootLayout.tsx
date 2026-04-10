import { Outlet, useNavigation } from "react-router-dom";
import { Suspense, useState } from "react";
import { useSession } from "@/auth";
import { LoadingScreen, NavigationProgress } from "@/components/Loading";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

export default function RootLayout() {
  const navigation = useNavigation();
  const isNavigating = navigation.state !== "idle";
  const { data } = useSession();
  const isAuthenticated = !!data?.user;

  const [isSidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      {isNavigating && <NavigationProgress />}

      <Navbar onMenuClick={() => setSidebarOpen((open) => !open)} />

      <div className="flex">
        {isAuthenticated && (
          <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen((open) => !open)} />
        )}
        <main className="flex-1 px-6 pt-20 pb-8 max-w-5xl mx-auto">
          <Suspense fallback={<LoadingScreen />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </>
  );
}
