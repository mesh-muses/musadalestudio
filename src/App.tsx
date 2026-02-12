import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "@/contexts/AppContext";
import { ProfileProvider } from "@/contexts/ProfileContext";
import { MainLayout } from "@/components/layout/MainLayout";
import { LocomotiveScrollWrapper } from "@/components/LocomotiveScrollWrapper";

// Pages
import Home from "./pages/Home";
import Gallery from "./pages/Gallery";
import Shop from "./pages/Shop";
import Profile from "./pages/Profile";
import Calls from "./pages/Calls";
import Saved from "./pages/Saved";
import Search from "./pages/Search";
import Inbox from "./pages/Inbox";
import Admin from "./pages/Admin";
import Workshelf from "./pages/Workshelf";
import NewProject from "./pages/NewProject";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AppProvider>
        <ProfileProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <LocomotiveScrollWrapper>
              <Routes>
                <Route path="/admin" element={<Admin />} />
                <Route
                  path="/*"
                  element={
                    <MainLayout>
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/home" element={<Navigate to="/" replace />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/discover" element={<Navigate to="/gallery" replace />} />
                        <Route path="/gallery" element={<Gallery />} />
                        <Route path="/shop" element={<Shop />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/profile/:userId" element={<Profile />} />
                        <Route path="/clusters" element={<Navigate to="/calls" replace />} />
                        <Route path="/calls" element={<Calls />} />
                        <Route path="/workshelf" element={<Workshelf />} />
                        <Route path="/saved" element={<Saved />} />
                        <Route path="/search" element={<Search />} />
                        <Route path="/inbox" element={<Inbox />} />
                        <Route path="/newproject" element={<NewProject />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </MainLayout>
                  }
                />
              </Routes>
            </LocomotiveScrollWrapper>
          </BrowserRouter>
        </ProfileProvider>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
