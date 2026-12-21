import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Languages, LogOut, Menu, User, X } from 'lucide-react';
import { SolTwinLogo } from './Logo';
import { useApp } from '../context/AppContext';

export interface NavItemConfig {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number | string;
  badgeTone?: 'amber' | 'neutral';
  mobileShortLabel?: string;
}

interface PortalLayoutProps {
  portalSubtitle: string;
  breadcrumb: string;
  pageTitle: string;
  navItems: NavItemConfig[];
  headerActions?: React.ReactNode;
  sidebarFooter: React.ReactNode;
  profileRoute: string;
  userRoleLabel: string;
  mobileBottomItems?: NavItemConfig[];
  children: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  portalSubtitle,
  breadcrumb,
  pageTitle,
  navItems,
  headerActions,
  sidebarFooter,
  profileRoute,
  userRoleLabel,
  mobileBottomItems,
  children,
}) => {
  const { language, toggleLanguage, t, logout, currentUser } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const bottomNav = mobileBottomItems || navItems.slice(0, 5);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white text-[#1D241E]">
      {/* Desktop Left Sidebar — matches SolTwin Figma exactly */}
      <aside className="hidden md:flex md:w-[232px] shrink-0 flex-col justify-between bg-[#F7F5EE] border-e border-[#E5DFD3] sticky top-0 h-screen">
        <div className="p-4 overflow-y-auto">
          <div className="px-2 pb-5">
            <SolTwinLogo subtitle={portalSubtitle} />
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to.split('/').length <= 2}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#314B3A] text-white shadow-xs'
                        : 'text-[#3A4238] hover:bg-[#ECE7DA]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0 opacity-90" />
                        <span className="leading-snug">{item.label}</span>
                      </span>
                      {item.badge !== undefined && Number(item.badge) > 0 && (
                        <span
                          className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold font-mono-num flex items-center justify-center shrink-0 ${
                            item.badgeTone === 'neutral'
                              ? isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-[#EAE4D7] text-[#4E554B]'
                              : 'bg-[#E2A83B] text-white'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Clean Sidebar Footer (no Sign out here — Sign out lives in top-right Profile dropdown) */}
        <div className="p-4 border-t border-[#E5DFD3] text-xs space-y-2.5 bg-[#F4F0E5]">
          {sidebarFooter}
          <div className="pt-0.5">
            <button
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#DED7C8] bg-white text-[11px] font-medium hover:bg-[#F5F2EA]"
            >
              <Languages className="w-3 h-3" />
              {language === 'en' ? 'العربية' : 'EN'}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-[#FDFCF9] border-b border-[#E5DFD3] px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg border border-[#E5DFD3] bg-[#F5F2EA]"
            aria-label="Open menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="text-[10px] text-[#62695E] truncate">{breadcrumb}</div>
            <div className="text-sm font-semibold truncate">{pageTitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleLanguage}
            className="px-2.5 py-1.5 rounded-lg border border-[#E5DFD3] bg-white text-xs font-medium"
          >
            {language === 'en' ? 'AR' : 'EN'}
          </button>
          <button
            onClick={() => setProfileMenuOpen((v) => !v)}
            className="w-8 h-8 rounded-full bg-[#314B3A] text-white text-xs font-semibold flex items-center justify-center overflow-hidden"
            aria-label="Profile menu"
          >
            {currentUser?.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-full h-full object-cover"
              />
            ) : (
              currentUser?.avatarInitials || 'NM'
            )}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#F7F5EE] h-full flex flex-col justify-between p-4 z-10 shadow-xl">
            <div className="overflow-y-auto">
              <div className="flex items-center justify-between pb-4 mb-3 border-b border-[#E5DFD3]">
                <SolTwinLogo subtitle={portalSubtitle} />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg border border-[#E5DFD3] bg-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium ${
                          isActive
                            ? 'bg-[#314B3A] text-white'
                            : 'text-[#3A4238] hover:bg-[#ECE7DA]'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== undefined && Number(item.badge) > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[11px] bg-[#E2A83B] text-white">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
            <div className="pt-3 border-t border-[#E5DFD3] text-xs space-y-2">
              {sidebarFooter}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        {/* Desktop Header — exact match to Figma + Profile Dropdown (Profile & Log out) */}
        <div className="hidden md:flex items-center justify-between gap-4 px-7 py-4 border-b border-[#E5DFD3] bg-white sticky top-0 z-20">
          <div className="min-w-0">
            <div className="text-xs text-[#62695E]">{breadcrumb}</div>
            <h1 className="text-[20px] font-semibold tracking-tight text-[#1D241E] truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {headerActions}

            <div className="h-7 w-px bg-[#E5DFD3] mx-1" />

            {/* Profile Dropdown Trigger & Menu (matches uploaded screenshot exactly) */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-2.5 px-2 py-1 rounded-xl hover:bg-[#F7F5EE] transition-colors text-start"
              >
                <div className="w-9 h-9 rounded-full bg-[#314B3A] text-white text-xs font-semibold flex items-center justify-center shrink-0 overflow-hidden">
                  {currentUser?.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    currentUser?.avatarInitials || 'NM'
                  )}
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#1D241E]">
                    {currentUser?.name || 'Nadia Mansour'}
                  </div>
                  <div className="text-[11px] text-[#62695E]">{userRoleLabel}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#62695E]" />
              </button>

              {profileMenuOpen && (
                <div className="absolute end-0 mt-2 w-48 bg-[#F7F5EE] border border-[#DED7C8] rounded-2xl shadow-lg overflow-hidden z-40">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate(profileRoute);
                    }}
                    className="w-full px-4 py-3 text-start text-xs font-medium text-[#1D241E] hover:bg-[#ECE7DA] flex items-center gap-2.5 transition-colors"
                  >
                    <User className="w-4 h-4 text-[#4E554B]" />
                    <span>{t('profile')}</span>
                  </button>
                  <div className="border-t border-[#E5DFD3]" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-start text-xs font-medium text-[#1D241E] hover:bg-[#ECE7DA] flex items-center gap-2.5 transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-[#4E554B]" />
                    <span>{t('logOut')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Profile Dropdown when tapped on mobile header */}
        {profileMenuOpen && (
          <div className="md:hidden fixed top-14 end-4 w-48 bg-[#F7F5EE] border border-[#DED7C8] rounded-2xl shadow-lg overflow-hidden z-50">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                navigate(profileRoute);
              }}
              className="w-full px-4 py-3 text-start text-xs font-medium text-[#1D241E] hover:bg-[#ECE7DA] flex items-center gap-2.5"
            >
              <User className="w-4 h-4 text-[#4E554B]" />
              <span>{t('profile')}</span>
            </button>
            <div className="border-t border-[#E5DFD3]" />
            <button
              type="button"
              onClick={handleLogout}
              className="w-full px-4 py-3 text-start text-xs font-medium text-[#1D241E] hover:bg-[#ECE7DA] flex items-center gap-2.5"
            >
              <LogOut className="w-4 h-4 text-[#4E554B]" />
              <span>{t('logOut')}</span>
            </button>
          </div>
        )}

        <main className="flex-1 px-4 py-5 md:px-7 md:py-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FDFCF9] border-t border-[#E5DFD3] flex items-center justify-around px-1 py-1.5">
        {bottomNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to.split('/').length <= 2}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
                  isActive ? 'text-[#314B3A] font-semibold' : 'text-[#62695E]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span className="truncate max-w-[60px]">{item.mobileShortLabel || item.label}</span>
              {item.badge !== undefined && Number(item.badge) > 0 && (
                <span className="absolute -top-0.5 right-1 px-1 rounded-full text-[9px] bg-[#E2A83B] text-white font-bold">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};
