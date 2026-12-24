import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SiteHeader from "../components/SiteHeader";
import SideDrawer from "../components/SideDrawer";
import HomePage from "../pages/HomePage";
import PlacePage from "../pages/PlacePage";
import RestaurantPage from "../pages/RestaurantPage";
import HotelPage from "../pages/HotelPage";
import TripListPage from "../pages/TripListPage";
import TripDetailPage from "../pages/TripDetailPage";

function AppRouter() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <BrowserRouter>
      <SiteHeader onMenuClick={() => setDrawerOpen(true)} />
      <SideDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <main className="site-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/places" element={<PlacePage />} />
          <Route path="/restaurants" element={<RestaurantPage />} />
          <Route path="/hotels" element={<HotelPage />} />
          <Route path="/trips" element={<TripListPage />} />
          <Route path="/trips/:id" element={<TripDetailPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default AppRouter;
