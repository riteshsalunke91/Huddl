import React, { useState } from "react";
import Sidebar from "./Sidebar.jsx";
import Header from "./Header.jsx";

export default function Layout({ children, headerTitle }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="content-column">
        <Header
          onOpenMobileNav={() => setMobileOpen(true)}
          titleOverride={headerTitle}
        />
        <main className="main-workspace">{children}</main>
      </div>
    </div>
  );
}
