import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AppSidebar } from "@/components/organisms/AppSidebar";
import { AppTopBar } from "@/components/organisms/AppTopBar";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const mdUpQuery = "(min-width: 768px)";

export function AppShellTemplate({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const isMdUp = useMediaQuery(mdUpQuery);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isMdUp) setMobileNavOpen(false);
  }, [isMdUp]);

  const showMobileBackdrop = !isMdUp && mobileNavOpen;

  return (
    <div className="flex min-h-screen min-w-0 bg-surface">
      {showMobileBackdrop ? (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-black/60"
          onClick={() => setMobileNavOpen(false)}
        />
      ) : null}
      <AppSidebar
        isMobileLayout={!isMdUp}
        mobileOpen={mobileNavOpen}
        onNavigate={() => setMobileNavOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopBar
          title={title}
          subtitle={subtitle}
          showMenuButton={!isMdUp}
          onMenuClick={() => setMobileNavOpen(true)}
        />
        <main className="min-w-0 flex-1 overflow-auto p-3 sm:p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
