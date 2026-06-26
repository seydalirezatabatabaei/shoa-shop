import {
  homeIcon,
  cartIcon,
  ordersIcon,
  walletIcon,
  profileIcon,
} from "./navbar/icons.js";

const navItems = [
  {
    label: "Home",
    href: "/src/pages/home/home.html",
    icon: homeIcon,
  },
  {
    label: "Cart",
    href: "/src/pages/cart/cart.html",
    icon: cartIcon,
  },
  {
    label: "Orders",
    href: "/src/pages/orders/orders.html",
    icon: ordersIcon,
  },
  {
    label: "Wallet",
    href: "/src/pages/wallet/wallet.html",
    icon: walletIcon,
  },
  {
    label: "Profile",
    href: "/src/pages/profile/profile.html",
    icon: profileIcon,
  },
];

export const renderNavbar = () => {
  const currentPath = window.location.pathname;

  return `
   <nav
      class="fixed bottom-0 left-0 right-0 mx-auto max-w-md bg-white border border-gray-200 px-4 py-2"
    >
      <ul class="mx-auto flex max-w-md items-center justify-between">
        ${navItems
          .map(({ label, href, icon }) => {
            const isActive = currentPath === href;

            return `
              <li>
                <a
                  href="${href}"
                  class="flex flex-col items-center gap-1 text-xs transition-colors ${
                    isActive ? "text-black font-medium" : "text-gray-400"
                  }"
                >
                  ${isActive ? icon.active : icon.inactive}

                  <span>${label}</span>
                </a>
              </li>
            `;
          })
          .join("")}
      </ul>
    </nav>
  `;
};
