import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { BookingsPage } from "@/features/bookings/pages/BookingsPage";
import { CategoriesPage } from "@/features/categories/pages/CategoriesPage";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";
import { HotelsPage } from "@/features/hotels/pages/HotelsPage";
import { ReviewsPage } from "@/features/reviews/pages/ReviewsPage";
import { RoomsPage } from "@/features/rooms/pages/RoomsPage";
import { UsersPage } from "@/features/users/pages/UsersPage";
import { AdminLayout } from "@/shared/layout/AdminLayout";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "hotels", element: <HotelsPage /> },
      { path: "categories", element: <CategoriesPage /> },
      { path: "rooms", element: <RoomsPage /> },
      { path: "bookings", element: <BookingsPage /> },
      { path: "reviews", element: <ReviewsPage /> },
      { path: "users", element: <UsersPage /> },
    ],
  },
]);
