import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import Products from "../pages/Products";
import ProductDetails from "../pages/ProductDetails";
import MainLayout from "../layouts/MainLayout";
import SellProduct from "../pages/SellProduct";
import Contact from "../pages/Contact";
import NotFound from "../errors/NotFound";
import Dashboard from "../pages/Dashboard";
import MyListings from "../pages/MyListings";
import { MyOrders, OrderDetails } from "../pages/Orders";
import { AuthProvider, RequireAuth } from "../services/auth";

function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route element={<RequireAuth roles={["SELLER", "ADMIN"]} />}>
              <Route path="/sell" element={<SellProduct />} />
              <Route path="/dashboard/listings" element={<MyListings />} />
              <Route path="/dashboard/listings/:id/edit" element={<SellProduct />} />
            </Route>
            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/orders" element={<MyOrders />} />
              <Route path="/dashboard/orders/:id" element={<OrderDetails />} />
            </Route>
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default AppRoutes;
