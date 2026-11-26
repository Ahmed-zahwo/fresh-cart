"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  CircleUser,
  Gift,
  Headset,
  Heart,
  LogOut,
  Mail,
  Menu,
  Phone,
  Search,
  ShoppingCart,
  Truck,
  User,
  UserPlus,
  X,
} from "lucide-react";
import { getCategories } from "@/services/category.service";
import type { Category } from "@/types/category";

const links = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Brands", href: "/brands" },
];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isDrawerCategoriesOpen, setIsDrawerCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const profileRef = useRef<HTMLDivElement>(null);
  const categoriesRequested = useRef(false);
  const router = useRouter();

  const { cartCount, isReady: isCartReady } = useCart();
  const {
    wishlistCount,
    isReady: isWishlistReady,
    isLoading: isWishlistLoading,
  } = useWishlist();
  const { user, isLoggedIn, logout } = useAuth();

  const userName = user?.name ?? "";
  const userEmail = user?.email ?? "";
  const showWishlistCount = isLoggedIn && wishlistCount > 0;
  const isInitialWishlistLoading = isLoggedIn && !isWishlistReady;
  const wishlistAriaLabel = isInitialWishlistLoading
    ? "Wishlist, loading item count"
    : showWishlistCount
      ? `Wishlist, ${wishlistCount} ${wishlistCount === 1 ? "item" : "items"}`
      : "Wishlist";

  const closeMenu = () => {
    setIsOpen(false);
    setIsDrawerCategoriesOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
    closeMenu();
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    router.push(`/search?keyword=${encodeURIComponent(query)}`);
    closeMenu();
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (categoriesRequested.current) return;

    categoriesRequested.current = true;

    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]))
      .finally(() => setIsCategoriesLoading(false));
  }, []);

  const categoryLinks = [
    { label: "All Categories", href: "/categories" },
    ...categories.map((category) => ({
      label: category.name,
      href: `/search?category=${category._id}`,
    })),
  ];

  return (
    <header className="sticky top-0 z-50 bg-white font-medium">
      {/* Part 1: Top Bar */}
      <div className="hidden border-b border-gray-200 bg-white lg:block">
        <div className="mx-auto flex h-10 max-w-384 items-center justify-between gap-6 px-4 text-sm leading-5 text-gray-500">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2">
              <Truck size={15} className="text-primary" />
              <span>Free Shipping on Orders 500 EGP</span>
            </span>

            <span className="flex items-center gap-2">
              <Gift size={15} className="text-primary" />
              <span>New Arrivals Daily</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <a
                href="tel:+18001234567"
                className="flex items-center gap-1.5 transition hover:text-primary"
              >
                <Phone size={14} />
                <span>+1 (800) 123-4567</span>
              </a>

              <a
                href="mailto:support@freshcart.com"
                className="flex items-center gap-1.5 transition hover:text-primary"
              >
                <Mail size={14} />
                <span>support@freshcart.com</span>
              </a>
            </div>

            <span className="h-4 w-px bg-gray-200" />

            {isLoggedIn ? (
              <div className="flex items-center gap-4 text-gray-600">
                <Link
                  href="/profile/settings"
                  className="flex items-center gap-1.5 hover:text-primary"
                >
                  <User size={14} />
                  <span>{userName}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 transition hover:text-primary"
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4 text-gray-600">
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 transition hover:text-primary"
                >
                  <User size={14} />
                  <span>Sign In</span>
                </Link>

                <Link
                  href="/signup"
                  className="flex items-center gap-1.5 transition hover:text-primary"
                >
                  <UserPlus size={14} />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Part 2: Main Header */}
      <div className="bg-white shadow-sm">
        <div className="mx-auto max-w-384 px-4">
          <div className="flex min-h-16 items-center justify-between gap-4 md:min-h-18">
            {/* Logo */}
            <Link
              href="/"
              className="shrink-0 text-2xl font-bold tracking-tight text-primary"
              onClick={closeMenu}
            >
              FreshCart
            </Link>

            {/* Desktop Search */}
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="relative hidden max-w-2xl flex-1 md:block"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search for products, brands and more..."
                className="h-11.5 w-full rounded-full border border-gray-200 bg-gray-50/50 py-3 pl-5 pr-12 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-primary"
              />

              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white transition hover:bg-green-700"
              >
                <Search size={17} />
              </button>
            </form>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-6 xl:flex">
              {links.map((link) => {
                const children =
                  link.label === "Categories" ? categoryLinks : null;

                return (
                  <div
                    key={link.label}
                    className="group relative"
                    onMouseEnter={
                      children ? () => setIsCategoriesOpen(true) : undefined
                    }
                    onMouseLeave={
                      children ? () => setIsCategoriesOpen(false) : undefined
                    }
                    onFocus={
                      children ? () => setIsCategoriesOpen(true) : undefined
                    }
                    onBlur={
                      children
                        ? (event) => {
                            const nextTarget = event.relatedTarget;

                            if (
                              !nextTarget ||
                              !event.currentTarget.contains(nextTarget as Node)
                            ) {
                              setIsCategoriesOpen(false);
                            }
                          }
                        : undefined
                    }
                  >
                    <Link
                      href={link.href}
                      className="flex items-center gap-1.5 py-2 text-base leading-6 text-gray-700 transition hover:text-primary"
                    >
                      {link.label}

                      {children && <ChevronDown size={14} />}
                    </Link>

                    {children && (
                      <div
                        aria-hidden={!isCategoriesOpen}
                        inert={!isCategoriesOpen}
                        style={{
                          transitionTimingFunction: isCategoriesOpen
                            ? "var(--ease-enter)"
                            : "var(--ease-exit)",
                        }}
                        className={`absolute left-0 top-full z-50 w-52 rounded-lg border border-gray-100 bg-white py-2 shadow-lg transition-all motion-ui ${
                          isCategoriesOpen
                            ? "translate-y-0 opacity-100"
                            : "pointer-events-none translate-y-2 opacity-0"
                        }`}
                      >
                        {children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            onClick={() => setIsCategoriesOpen(false)}
                            className="block px-4 py-2.5 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-primary"
                          >
                            {child.label}
                          </Link>
                        ))}
                        {isCategoriesLoading && (
                          <span
                            role="status"
                            aria-live="polite"
                            className="block px-4 py-2.5 text-sm text-gray-400"
                          >
                            Loading categories…
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Header Actions */}
            <div className="flex shrink-0 items-center gap-1 md:gap-2">
              {/* Support */}
              <div className="hidden pr-2 lg:block">
                <a
                  href="mailto:support@freshcart.com"
                  className="flex items-center gap-2 pr-3"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-primary">
                    <Headset size={21} />
                  </span>

                  <span className="flex flex-col text-xs leading-4">
                    <span className="text-gray-400">Support</span>
                    <span className="font-semibold text-gray-700">
                      24/7 Help
                    </span>
                  </span>
                </a>
              </div>

              {/* Wishlist */}
              <Link
                href="/wishlist"
                aria-label={wishlistAriaLabel}
                aria-busy={isLoggedIn && isWishlistLoading}
                className="relative rounded-full p-2.5 text-gray-500 transition hover:text-primary"
              >
                <Heart size={21} />

                {isInitialWishlistLoading ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-50 p-1"
                  >
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-red-300 border-t-red-600" />
                  </span>
                ) : showWishlistCount ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                ) : null}
              </Link>

              {/* Cart */}
              <Link
                href="/cart"
                aria-label={
                  isCartReady ? `Cart, ${cartCount} items` : "Cart, loading"
                }
                className="relative rounded-full p-2.5 text-gray-500 transition hover:text-primary"
              >
                <ShoppingCart size={21} />

                {!isCartReady ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -top-0.5 h-5 min-w-5 animate-pulse rounded-full bg-gray-100"
                  />
                ) : cartCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                ) : null}
              </Link>

              {/* Profile */}
              {isLoggedIn ? (
                <div ref={profileRef} className="relative hidden lg:block">
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen((prev) => !prev)}
                    aria-label="Open profile menu"
                    aria-expanded={isProfileOpen}
                    className="rounded-full p-2.5 text-gray-500 transition hover:bg-green-50 hover:text-primary"
                  >
                    <CircleUser size={23} />
                  </button>

                  <div
                    aria-hidden={!isProfileOpen}
                    inert={!isProfileOpen}
                    style={{
                      transitionTimingFunction: isProfileOpen
                        ? "var(--ease-enter)"
                        : "var(--ease-exit)",
                    }}
                    className={`absolute right-0 top-full z-70 mt-3 w-70 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl transition-all motion-ui ${
                      isProfileOpen
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none -translate-y-2 opacity-0"
                    }`}
                  >
                      {/* User Info */}
                      <div className="flex items-center gap-3 px-4 py-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-50 text-primary">
                          <CircleUser size={26} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {userName}
                          </p>

                          <p className="truncate text-xs text-gray-500">
                            {userEmail}
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-gray-100" />

                      {/* Account Links */}
                      <div className="py-2">
                        {[
                          {
                            label: "My Orders",
                            href: "/orders",
                            icon: ShoppingCart,
                          },
                          {
                            label: "My Wishlist",
                            href: "/wishlist",
                            icon: Heart,
                          },
                          {
                            label: "Addresses",
                            href: "/profile/addresses",
                            icon: Truck,
                          },
                          {
                            label: "Settings",
                            href: "/profile/settings",
                            icon: CircleUser,
                          },
                        ].map((item) => {
                          const Icon = item.icon;

                          return (
                            <Link
                              key={item.label}
                              href={item.href}
                              onClick={() => setIsProfileOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 transition hover:bg-gray-50 hover:text-primary"
                            >
                              <Icon size={17} />
                              <span>{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>

                      <div className="border-t border-gray-100" />

                      {/* Sign Out */}
                      <div className="p-2">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-500 transition hover:bg-red-50"
                        >
                          <LogOut size={17} />
                          <span>Sign Out</span>
                        </button>
                      </div>
                  </div>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="hidden items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 lg:flex"
                >
                  <User size={17} />
                  <span>Sign In</span>
                </Link>
              )}

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => {
                  setIsOpen((prev) => !prev);
                  setIsDrawerCategoriesOpen(false);
                }}
                className="ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white transition hover:bg-green-700 xl:hidden"
                aria-label={isOpen ? "Close menu" : "Open menu"}
                aria-expanded={isOpen}
              >
                {isOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="hidden">
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="relative"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search products..."
                className="h-11.5 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-4 pr-12 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-primary"
              />

              <button
                type="submit"
                aria-label="Search"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg bg-primary text-white"
              >
                <Search size={16} />
              </button>
            </form>
          </div>

          {/* Mobile Navigation Drawer */}
            <div
              aria-hidden={!isOpen}
              inert={!isOpen}
              style={{
                transitionTimingFunction: isOpen
                  ? "var(--ease-enter)"
                  : "var(--ease-exit)",
              }}
              className={`fixed inset-0 top-0 z-60 bg-black/40 transition-opacity motion-ui xl:hidden ${
                isOpen ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <aside
                style={{
                  transitionTimingFunction: isOpen
                    ? "var(--ease-enter)"
                    : "var(--ease-exit)",
                }}
                className={`ml-auto flex h-full w-[320px] max-w-[85%] flex-col overflow-y-auto bg-white shadow-xl transition-transform motion-emphasis ${
                  isOpen ? "translate-x-0" : "translate-x-full"
                }`}
              >
                {/* Drawer Header */}
                <div className="flex h-17.25 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4">
                  <Link
                    href="/"
                    onClick={closeMenu}
                    className="flex items-center gap-2 text-2xl font-bold tracking-tight text-gray-900"
                  >
                    <ShoppingCart size={24} className="text-primary" />
                    <span>FreshCart</span>
                  </Link>

                  <button
                    type="button"
                    onClick={closeMenu}
                    aria-label="Close menu"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600"
                  >
                    <X size={19} />
                  </button>
                </div>

                {/* Drawer Search */}
                <div className="shrink-0 p-4">
                  <form
                    role="search"
                    onSubmit={handleSearchSubmit}
                    className="relative"
                  >
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search products..."
                      className="h-10.25 w-full rounded-[10px] border border-gray-200 bg-gray-50 py-2 pl-4 pr-12 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-primary"
                    />

                    <button
                      type="submit"
                      aria-label="Search"
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg bg-primary text-white"
                    >
                      <Search size={15} />
                    </button>
                  </form>
                </div>

                {/* Drawer Links */}
                <nav className="flex flex-col gap-1 px-4 py-2">
                  {links.map((link) => {
                    const children =
                      link.label === "Categories" ? categoryLinks : null;

                    return (
                      <div key={link.label}>
                        <div className="flex min-h-12 items-center rounded-xl pr-2 transition hover:bg-gray-50">
                          <Link
                            href={link.href}
                            onClick={closeMenu}
                            className="flex min-h-12 flex-1 items-center rounded-xl px-4 py-3 text-base font-medium text-gray-700 transition hover:text-primary"
                          >
                            {link.label}
                          </Link>

                          {children && (
                            <button
                              type="button"
                              onClick={() =>
                                setIsDrawerCategoriesOpen((prev) => !prev)
                              }
                              aria-expanded={isDrawerCategoriesOpen}
                              aria-controls="drawer-categories-submenu"
                              aria-label={
                                isDrawerCategoriesOpen
                                  ? "Collapse categories"
                                  : "Expand categories"
                              }
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-primary"
                            >
                              <ChevronDown
                                size={16}
                                className={`transition-transform ${
                                  isDrawerCategoriesOpen ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          )}
                        </div>

                        {children && (
                          <div
                            id="drawer-categories-submenu"
                            className={
                              isDrawerCategoriesOpen
                                ? "mb-2 ml-4 flex flex-col border-l-2 border-gray-100 pl-3"
                                : "hidden"
                            }
                          >
                            {children.map((child) => (
                              <Link
                                key={child.label}
                                href={child.href}
                                onClick={closeMenu}
                                className="py-2.5 text-sm text-gray-500 transition hover:text-primary"
                              >
                                {child.label}
                              </Link>
                            ))}
                            {isCategoriesLoading && (
                              <span
                                role="status"
                                aria-live="polite"
                                className="py-2.5 text-sm text-gray-400"
                              >
                                Loading categories…
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </nav>

                <div className="mx-4 my-2 border-t border-gray-100" />

                {/* Wishlist and Cart */}
                <div className="flex flex-col gap-1 px-4 py-2">
                  <Link
                    href="/wishlist"
                    onClick={closeMenu}
                    aria-label={wishlistAriaLabel}
                    aria-busy={isLoggedIn && isWishlistLoading}
                    className="flex h-15 items-center gap-3 rounded-xl px-4 transition hover:bg-gray-50"
                  >
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-red-50 text-red-500">
                      <Heart size={19} />

                      {isInitialWishlistLoading ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-white p-0.5"
                        >
                          <span className="h-3 w-3 animate-spin rounded-full border-2 border-red-300 border-t-red-600" />
                        </span>
                      ) : showWishlistCount ? (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                          {wishlistCount > 99 ? "99+" : wishlistCount}
                        </span>
                      ) : null}
                    </span>

                    <span className="text-base font-medium text-gray-700">
                      Wishlist
                    </span>
                  </Link>

                  <Link
                    href="/cart"
                    onClick={closeMenu}
                    className="flex h-15 items-center gap-3 rounded-xl px-4 transition hover:bg-gray-50"
                  >
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-green-50 text-primary">
                      <ShoppingCart size={19} />

                      {!isCartReady ? (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1 -top-1 h-4 min-w-4 animate-pulse rounded-full bg-gray-100"
                        />
                      ) : cartCount > 0 ? (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-white">
                          {cartCount > 99 ? "99+" : cartCount}
                        </span>
                      ) : null}
                    </span>

                    <span className="text-base font-medium text-gray-700">
                      Cart
                    </span>
                  </Link>
                </div>

                <div className="mx-4 my-2 border-t border-gray-100" />

                {/* Account */}
                <div className="flex flex-col gap-3 px-4 py-2">
                  {isLoggedIn ? (
                    <>
                      <Link
                        href="/profile/settings"
                        onClick={closeMenu}
                        aria-label="My Profile"
                        className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 transition hover:border-green-200"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-primary">
                          <CircleUser size={22} />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-gray-900">
                            {userName}
                          </span>
                          <span className="block truncate text-xs text-gray-500">
                            {userEmail}
                          </span>
                        </span>

                        <ChevronRight
                          size={18}
                          className="shrink-0 text-gray-400"
                        />
                      </Link>

                      <div className="grid grid-cols-2 gap-3">
                        <Link
                          href="/orders"
                          onClick={closeMenu}
                          className="flex h-12 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white transition hover:bg-green-700"
                        >
                          <span className="text-white">My Orders</span>
                        </Link>

                        <Link
                          href="/profile/settings"
                          onClick={closeMenu}
                          className="flex h-12 items-center justify-center rounded-xl border-2 border-primary bg-white text-sm font-semibold text-primary transition hover:bg-green-50"
                        >
                          <span className="text-primary">Settings</span>
                        </Link>
                      </div>

                      <Link
                        href="/profile/addresses"
                        onClick={closeMenu}
                        className="flex h-10 items-center justify-between rounded-xl px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        <span>Addresses</span>
                        <ChevronRight size={16} className="text-gray-400" />
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex h-12 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <LogOut size={18} />
                        <span>Sign Out</span>
                      </button>
                    </>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      <Link
                        href="/login"
                        onClick={closeMenu}
                        className="flex h-12 items-center justify-center rounded-xl bg-primary text-base font-semibold text-white transition hover:bg-green-700"
                      >
                        <span className="text-white">Sign In</span>
                      </Link>

                      <Link
                        href="/signup"
                        onClick={closeMenu}
                        className="flex h-12 items-center justify-center rounded-xl border-2 border-primary bg-white text-base font-semibold text-primary transition hover:bg-green-50"
                      >
                        <span className="text-primary">Sign Up</span>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Support */}
                <div className="mt-auto shrink-0 p-4">
                  <a
                    href="mailto:support@freshcart.com"
                    onClick={closeMenu}
                    className="flex h-18.5 items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4 transition hover:border-green-200"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-primary">
                      <Headset size={21} />
                    </span>

                    <span className="flex flex-col text-left">
                      <span className="text-sm font-semibold text-gray-700">
                        Need Help?
                      </span>

                      <span className="text-sm font-medium text-primary">
                        Contact Support
                      </span>
                    </span>
                  </a>
                </div>
              </aside>

              {/* Close drawer when clicking outside */}
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={closeMenu}
                className="absolute inset-0 -z-10 cursor-default"
              />
            </div>
        </div>
      </div>
    </header>
  );
}
