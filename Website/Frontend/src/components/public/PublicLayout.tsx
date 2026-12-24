import { useState, type ReactNode } from "react";

import Navbar from "./Navbar";
import OrderDrawer from "./OrderDrawer";
import SearchModal from "./SearchModal";
import PublicFooter from "./PublicFooter";

export default function PublicLayout({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#0D0907] text-[#F5EFEA]">
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <main className="flex-1 pt-20">{children}</main>
      <PublicFooter />
      <OrderDrawer />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
