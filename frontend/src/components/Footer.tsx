import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";

const copyrightYear = new Date().getFullYear();

function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-14 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10">
          <div>
            <Link to="/" className="inline-block mb-4">
              <img
                src="/images/regear-logo.png"
                alt="ReGear"
                className="h-14 w-auto object-contain"
              />
            </Link>

            <p className="text-sm text-slate-500 leading-7 max-w-xs">
              Buy smart, sell better and give pre-owned products a second life.
              Discover a smarter way to shop with ReGear.
            </p>

            <div className="flex items-center gap-4 mt-5">
              <a
                href="#"
                aria-label="Facebook"
                className="hover:text-blue-600 transition"
              >
                <FaFacebookF size={18} />
              </a>

              <a
                href="#"
                aria-label="Instagram"
                className="hover:text-blue-600 transition"
              >
                <FaInstagram size={18} />
              </a>

              <a
                href="#"
                aria-label="LinkedIn"
                className="hover:text-blue-600 transition"
              >
                <FaLinkedinIn size={18} />
              </a>

              <a
                href="#"
                aria-label="X"
                className="hover:text-blue-600 transition"
              >
                <FaXTwitter size={18} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-slate-900 font-semibold mb-5">Explore</h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="hover:text-blue-600 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-blue-600 transition">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-blue-600 transition">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/sell" className="hover:text-blue-600 transition">
                  Sell Products
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-slate-900 font-semibold mb-5">Account</h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/login" className="hover:text-blue-600 transition">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-blue-600 transition">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/dashboard/orders" className="hover:text-blue-600 transition">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/dashboard/listings" className="hover:text-blue-600 transition">
                  My Listings
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <Link
              to="/contact"
              className="text-slate-900 font-semibold mb-5 inline-block hover:text-blue-600 transition"
            >
              Contact Us
            </Link>

            <ul className="space-y-4 text-sm">
              <li className="flex items-center gap-3">
                <Mail size={17} className="text-blue-600 shrink-0" />
                <span>support@regear.com</span>
              </li>

              <li className="flex items-center gap-3">
                <Phone size={17} className="text-blue-600 shrink-0" />
                <span>Customer Support</span>
              </li>

              <li className="flex items-center gap-3">
                <MapPin size={17} className="text-blue-600 shrink-0" />
                <span>India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 text-center">
            © {copyrightYear} ReGear. All rights reserved.
          </p>

          <div className="flex items-center gap-5 text-xs text-slate-500">
            <Link to="/" className="hover:text-blue-600 transition">
              Privacy Policy
            </Link>

            <Link to="/" className="hover:text-blue-600 transition">
              Terms & Conditions
            </Link>
          </div>

          <p className="text-sm text-blue-600 font-semibold">
            Buy • Sell • Reimagine
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
