"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LuLogIn,
  LuLogOut,
  LuMonitor,
  LuMoon,
  LuSun,
} from "react-icons/lu";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  checkAuthRequest,
  clearManualLoginUrl,
  logoutRequest,
  ssoLoginRequest,
} from "@/store/slices/authSlice";

export interface AppHeaderProps {
  availableCount?: number;
  inUseCount?: number;
}

type ThemeMode = "system" | "light" | "dark";

const THEME_STORAGE_KEY = "theme-preference";

export function AppHeader({
  availableCount,
  inUseCount,
}: AppHeaderProps) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, loading, loggingOut, manualLoginUrl } =
    useAppSelector((state) => state.auth);
  const boardKeys = useAppSelector(
    (state) => state.keyMovements?.boardKeys ?? []
  );
  const currentlyPickedKeys = useAppSelector(
    (state) => state.keyMovements?.currentlyPickedKeys ?? []
  );

  const [themeMode, setThemeMode] = useState<ThemeMode>("system");

  const applyTheme = useCallback((mode: ThemeMode) => {
    if (typeof window === "undefined") return;
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    const shouldBeDark = mode === "dark" || (mode === "system" && prefersDark);
    document.documentElement.classList.toggle("dark", shouldBeDark);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
    const initialMode: ThemeMode =
      saved === "light" || saved === "dark" || saved === "system"
        ? saved
        : "system";

    setThemeMode(initialMode);
    applyTheme(initialMode);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = () => {
      const current =
        (localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null) ||
        "system";
      if (current === "system") {
        applyTheme("system");
      }
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () =>
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, [applyTheme]);

  useEffect(() => {
    dispatch(checkAuthRequest());
  }, [dispatch]);

  const computedCounts = useMemo(() => {
    if (typeof availableCount === "number" && typeof inUseCount === "number") {
      return { available: availableCount, inUse: inUseCount };
    }

    const totalBoard = Array.isArray(boardKeys) ? boardKeys.length : 0;
    const picked = Array.isArray(currentlyPickedKeys)
      ? currentlyPickedKeys.length
      : 0;
    const resolvedInUse = typeof inUseCount === "number" ? inUseCount : picked;
    const resolvedAvailable =
      typeof availableCount === "number"
        ? availableCount
        : Math.max(0, totalBoard - resolvedInUse);

    return { available: resolvedAvailable, inUse: resolvedInUse };
  }, [availableCount, inUseCount, boardKeys, currentlyPickedKeys]);

  const handleCycleTheme = () => {
    const order: ThemeMode[] = ["system", "light", "dark"];
    const nextMode = order[(order.indexOf(themeMode) + 1) % order.length];
    setThemeMode(nextMode);
    localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    applyTheme(nextMode);
  };

  const handleLogin = () => {
    if (loading || loggingOut) return;
    dispatch(clearManualLoginUrl());
    dispatch(ssoLoginRequest());
  };

  const handleLogout = () => {
    if (loading || loggingOut) return;
    dispatch(logoutRequest());
  };

  const displayedName =
    isAuthenticated && user?.display_name
      ? user.display_name
      : isAuthenticated && user?.login
        ? user.login
        : loading
          ? "Verificando sessão..."
          : "Visitante";

  const userInitial = (displayedName.trim()[0] || "V").toUpperCase();

  const isMovementsActive =
    pathname === "/" ||
    pathname?.startsWith("/moviments") ||
    pathname?.startsWith("/movements") ||
    pathname?.startsWith("/movimentacao");
  const isKeysActive = pathname?.startsWith("/keys");
  const isUsersActive =
    pathname?.startsWith("/collaborators") || pathname?.startsWith("/users");

  const authActionLoading = loading || loggingOut;

  const themeTitle =
    themeMode === "system"
      ? "Tema: Sistema (clique para Claro)"
      : themeMode === "light"
        ? "Tema: Claro (clique para Escuro)"
        : "Tema: Escuro (clique para Sistema)";

  return (
    <header className="no-print sticky top-0 z-40 w-full bg-surface border-b border-borderSubtle">
      {manualLoginUrl && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 sm:px-6 py-2 text-xs text-amber-600 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
          <span>
            Não foi possível autenticar automaticamente pela sessão central do domínio.
          </span>
          <a
            href={manualLoginUrl}
            className="font-semibold underline hover:opacity-80"
          >
            Entrar com usuário e senha do domínio
          </a>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Marca / Unidade */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-xs"
            style={{
              background: "linear-gradient(135deg, #007791 0%, #1D9A8A 100%)",
            }}
          >
            CK
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-primary truncate leading-tight">
              Hospital Estadual de Franca
            </div>
            <div className="text-xs text-secondary truncate leading-tight mt-0.5">
              Control Keys · Movimentação de Chaves
            </div>
          </div>
        </div>

        {/* Navegação principal */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link
            href="/"
            className={`px-3.5 py-1.5 rounded-lg font-medium transition-colors ${
              isMovementsActive
                ? "bg-badge-bg text-badge-text font-semibold"
                : "text-secondary hover:text-primary"
            }`}
          >
            Movimentações
          </Link>

          <Link
            href="/keys"
            className={`px-3.5 py-1.5 rounded-lg font-medium transition-colors ${
              isKeysActive
                ? "bg-badge-bg text-badge-text font-semibold"
                : "text-secondary hover:text-primary"
            }`}
          >
            Chaves
          </Link>

          <Link
            href="/collaborators"
            className={`px-3.5 py-1.5 rounded-lg font-medium transition-colors ${
              isUsersActive
                ? "bg-badge-bg text-badge-text font-semibold"
                : "text-secondary hover:text-primary"
            }`}
          >
            Colaboradores
          </Link>
        </nav>

        {/* Indicadores, tema, usuário e entrar/sair */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-badge-bg text-badge-text">
            {computedCounts.available} disponíveis
          </span>

          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300">
            {computedCounts.inUse} em uso
          </span>

          <button
            type="button"
            onClick={handleCycleTheme}
            title={themeTitle}
            aria-label={themeTitle}
            className="w-9 h-9 rounded-lg border border-borderSubtle bg-subtle hover:opacity-80 flex items-center justify-center transition-opacity cursor-pointer"
          >
            {themeMode === "system" && (
              <LuMonitor className="w-4 h-4 text-badge-text" />
            )}
            {themeMode === "light" && (
              <LuSun className="w-4 h-4 text-amber-500" />
            )}
            {themeMode === "dark" && (
              <LuMoon className="w-4 h-4 text-sky-400" />
            )}
          </button>

          <div className="flex items-center gap-2 pl-1">
            <div className="hidden lg:flex flex-col text-right leading-tight">
              <span className="text-xs font-medium text-secondary">
                {displayedName}
              </span>
              {isAuthenticated && user?.office && (
                <span className="text-[10px] text-secondary/80 truncate max-w-[180px]">
                  {user.office}
                </span>
              )}
            </div>
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-xs shrink-0"
              style={{
                background: "linear-gradient(135deg, #007791 0%, #1D9A8A 100%)",
              }}
            >
              {userInitial}
            </div>
          </div>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              disabled={authActionLoading}
              title="Sair do sistema"
              className="h-9 px-2.5 rounded-lg border border-borderSubtle bg-subtle hover:bg-rose-500/10 hover:text-rose-500 hover:border-rose-500/30 flex items-center gap-1.5 text-xs font-medium text-secondary transition-colors cursor-pointer disabled:opacity-50"
            >
              <LuLogOut className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">
                {loggingOut ? "Saindo..." : "Sair"}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLogin}
              disabled={authActionLoading}
              title="Entrar com SSO"
              className="h-9 px-3 rounded-lg border border-borderSubtle bg-subtle hover:bg-badge-bg hover:text-badge-text hover:border-brand/30 flex items-center gap-1.5 text-xs font-medium text-secondary transition-colors cursor-pointer disabled:opacity-50"
            >
              <LuLogIn className="w-3.5 h-3.5" />
              <span>{loading ? "Entrando..." : "Entrar"}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}