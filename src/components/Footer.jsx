import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#10291F] text-[#F8F6EF] border-t border-[#173D2C]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2 text-[#F8F6EF]">
              <Leaf className="w-6 h-6 text-[#A0B49A]" strokeWidth={1.75} />
              <span className="font-serif text-2xl font-semibold tracking-tight">GreenRoots</span>
            </Link>
            <p className="text-sm text-[#A0B49A] leading-relaxed max-w-sm">
              Nature · Plants · A Better Tomorrow. Cultivating sustainable botanical sanctuaries with conservatory-grown
              indoor plants, heirloom seeds, and handcrafted planters.
            </p>
            <div className="pt-2 space-y-2 text-xs text-[#EEECE1]/80">
              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-[#A0B49A] shrink-0" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#A0B49A] shrink-0" />
                <span>support@greenroots.com</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-[#A0B49A] shrink-0" />
                <span>42 Botanical Avenue, Ahmedabad, Gujarat</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-base font-semibold text-[#F8F6EF] mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-[#EEECE1]/75">
              <li>
                <Link to="/" className="hover:text-[#F8F6EF] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-[#F8F6EF] transition-colors">
                  Shop All
                </Link>
              </li>
              <li>
                <Link to="/plant-care" className="hover:text-[#F8F6EF] transition-colors">
                  Plant Care Assistant
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F8F6EF] transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F8F6EF] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif text-base font-semibold text-[#F8F6EF] mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm text-[#EEECE1]/75">
              <li>
                <Link to="/shop?category=indoor-plants" className="hover:text-[#F8F6EF] transition-colors">
                  Indoor Plants
                </Link>
              </li>
              <li>
                <Link to="/shop?category=outdoor-plants" className="hover:text-[#F8F6EF] transition-colors">
                  Outdoor Plants
                </Link>
              </li>
              <li>
                <Link to="/shop?category=flower-seeds" className="hover:text-[#F8F6EF] transition-colors">
                  Flower &amp; Vegetable Seeds
                </Link>
              </li>
              <li>
                <Link to="/shop?category=pots-planters" className="hover:text-[#F8F6EF] transition-colors">
                  Pots &amp; Planters
                </Link>
              </li>
              <li>
                <Link to="/shop?category=gardening-tools" className="hover:text-[#F8F6EF] transition-colors">
                  Gardening Tools
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-serif text-base font-semibold text-[#F8F6EF] mb-4">Customer Service</h4>
            <ul className="space-y-2.5 text-sm text-[#EEECE1]/75">
              <li>
                <Link to="/account" className="hover:text-[#F8F6EF] transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link to="/account?tab=orders" className="hover:text-[#F8F6EF] transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#F8F6EF] transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/account?tab=wishlist" className="hover:text-[#F8F6EF] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F8F6EF] transition-colors">
                  Shipping &amp; Care Guarantee
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#173D2C] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A0B49A]">
          <p>© {new Date().getFullYear()} GreenRoots Botanical Nursery. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-[#F8F6EF]">
              Sustainability Pledge
            </Link>
            <Link to="/contact" className="hover:text-[#F8F6EF]">
              Privacy &amp; Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
