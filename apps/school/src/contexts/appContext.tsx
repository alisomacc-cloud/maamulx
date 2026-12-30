import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useMemo,
} from 'react';

import {
  Permission,
} from '../permissions/permissions';

import {
  UserRole,
  getRolePermissions,
} from '../permissions/rolePermissions';

import { useAuthStore } from '../lib/authStore';
import { normalizeRole } from '../permissions/roleUtils';

/* =========================================================
   TYPES
========================================================= */

export type Language = 'so' | 'en' | 'am';

export type Theme = 'dark' | 'light';

/* =========================================================
   CURRENT USER
========================================================= */

export interface CurrentUser {
  id: string;

  fullName: string;

  email?: string;

  role: UserRole;

  /**
   * School the user belongs to.
   */
  schoolId: string;

  /**
   * Optional branch.
   *
   * A school with one branch may not need this.
   */
  branchId?: string;

  /**
   * Is Super Admin flag
   */
  isSuperAdmin?: boolean;

  /**
   * School-specific permission overrides.
   *
   * Example:
   *
   * {
   *   "payments.create": false,
   *   "reports.export": true
   * }
   */
  permissionOverrides?: Partial<
    Record<Permission, boolean>
  >;
}

/* =========================================================
   CONTEXT TYPE
========================================================= */

interface AppContextType {
  /* -------------------------------------------------------
     THEME
  ------------------------------------------------------- */

  darkMode: boolean;

  toggleTheme: () => void;


  /* -------------------------------------------------------
     LANGUAGE
  ------------------------------------------------------- */

  language: Language;

  setLanguage: (lang: Language) => void;


  /* -------------------------------------------------------
     CURRENT USER
  ------------------------------------------------------- */

  currentUser: CurrentUser | null;

  setCurrentUser: (
    user: CurrentUser | null
  ) => void;

  clearCurrentUser: () => void;


  /* -------------------------------------------------------
     ROLE
  ------------------------------------------------------- */

  role: UserRole | null;


  /* -------------------------------------------------------
     PERMISSIONS
  ------------------------------------------------------- */

  hasPermission: (
    permission: Permission
  ) => boolean;

  hasAnyPermission: (
    permissions: Permission[]
  ) => boolean;

  hasAllPermissions: (
    permissions: Permission[]
  ) => boolean;

  getEffectivePermissions: () => Permission[];


  /* -------------------------------------------------------
     NETWORK / OFFLINE
  ------------------------------------------------------- */

  isOnline: boolean;

  isOffline: boolean;


  /* -------------------------------------------------------
     SYNC
  ------------------------------------------------------- */

  isSyncing: boolean;

  setIsSyncing: (
    value: boolean
  ) => void;

  lastSyncedAt: Date | null;

  setLastSyncedAt: (
    value: Date | null
  ) => void;
}

/* =========================================================
   CONTEXT
========================================================= */

const AppContext = createContext<
  AppContextType | undefined
>(undefined);


/* =========================================================
   LOCAL STORAGE KEYS
========================================================= */

const STORAGE_KEYS = {
  THEME: 'app_theme',
  LANGUAGE: 'app_lang',
  LAST_SYNCED_AT: 'last_synced_at',
};


/* =========================================================
   PROVIDER
========================================================= */

export const AppProvider: React.FC<{
  children: ReactNode;
}> = ({ children }) => {

  // Ka soo jiid xogta Supabase authStore
  const { profile, session } = useAuthStore();

  /* =======================================================
     THEME
  ======================================================= */

  const [darkMode, setDarkMode] =
    useState<boolean>(() => {
      const saved =
        localStorage.getItem(
          STORAGE_KEYS.THEME
        );

      return saved
        ? saved === 'dark'
        : true;
    });


  /* =======================================================
     LANGUAGE
  ======================================================= */

  const [language, setLanguageState] =
    useState<Language>(() => {
      const saved =
        localStorage.getItem(
          STORAGE_KEYS.LANGUAGE
        );

      if (
        saved === 'so' ||
        saved === 'en' ||
        saved === 'am'
      ) {
        return saved;
      }

      return 'so';
    });


  /* =======================================================
     CURRENT USER (Synced from useAuthStore & Profile)
  ======================================================= */

  const currentUser: CurrentUser | null = useMemo(() => {
    if (!session || !profile) {
      return null;
    }

    // Isticmaal normalizeRole si aad u saxdo magaca doorka (tusaale: "School Owner" -> "owner")
    const rawRoleName = profile.role_name || profile.roles?.name;
    const normalizedRole = normalizeRole(rawRoleName) || 'teacher';

    return {
      id: profile.id,
      fullName: profile.full_name || profile.name || 'User',
      email: profile.email || session.user?.email,
      role: normalizedRole,
      schoolId: profile.school_id || profile.business_id || '',
      branchId: profile.school_branch_id || profile.branch_id
  ? String(profile.school_branch_id || profile.branch_id)
  : undefined,
      isSuperAdmin: !!profile.is_super_admin,
      permissionOverrides: profile.permissionOverrides,
    };
  }, [session, profile]);


  /* =======================================================
     NETWORK STATE
  ======================================================= */

  const [isOnline, setIsOnline] =
    useState<boolean>(() => {
      return navigator.onLine;
    });


  /* =======================================================
     SYNC STATE
  ======================================================= */

  const [isSyncing, setIsSyncing] =
    useState<boolean>(false);


  /* =======================================================
     LAST SYNCED
  ======================================================= */

  const [lastSyncedAt, setLastSyncedAtState] =
    useState<Date | null> (() => {

      const saved =
        localStorage.getItem(
          STORAGE_KEYS.LAST_SYNCED_AT
        );

      if (!saved) {
        return null;
      }

      const date = new Date(saved);

      if (Number.isNaN(date.getTime())) {
        return null;
      }

      return date;
    });


  /* =======================================================
     THEME TOGGLE
  ======================================================= */

  const toggleTheme = useCallback(() => {

    setDarkMode((previous) => {

      const next =
        !previous;

      localStorage.setItem(
        STORAGE_KEYS.THEME,
        next
          ? 'dark'
          : 'light'
      );

      return next;
    });

  }, []);


  /* =======================================================
     LANGUAGE SETTER
  ======================================================= */

  const setLanguage = useCallback(
    (lang: Language) => {

      setLanguageState(lang);

      localStorage.setItem(
        STORAGE_KEYS.LANGUAGE,
        lang
      );

    },
    []
  );


  /* =======================================================
     SET CURRENT USER (Managed via useAuthStore)
  ======================================================= */

  const setCurrentUser = useCallback(
    (_user: CurrentUser | null) => {
      console.warn('setCurrentUser is managed directly by useAuthStore.');
    },
    []
  );


  /* =======================================================
     CLEAR CURRENT USER (Managed via useAuthStore)
  ======================================================= */

  const clearCurrentUser = useCallback(() => {
    console.warn('clearCurrentUser is managed directly by useAuthStore signOut.');
  }, []);


  /* =======================================================
     CURRENT ROLE
  ======================================================= */

  const role: UserRole | null =
    currentUser?.role ?? null;


  /* =======================================================
     EFFECTIVE PERMISSIONS
  ======================================================= */

  const getEffectivePermissions =
    useCallback((): Permission[] => {

      if (!currentUser) {
        return [];
      }


      /*
       * SUPER ADMIN OR OWNER
       *
       * Has full school access.
       */

      if (
        currentUser.isSuperAdmin ||
        currentUser.role === 'owner'
      ) {

        return Object.values(
          getRolePermissions('owner')
        );

      }


      /*
       * DEFAULT ROLE PERMISSIONS
       */

      const rolePermissions =
        getRolePermissions(
          currentUser.role
        );


      /*
       * SCHOOL-SPECIFIC OVERRIDES
       */

      const overrides =
        currentUser.permissionOverrides ?? {};


      /*
       * Use Set so we don't get duplicate
       * permissions.
       */

      const effective =
        new Set<Permission>(
          rolePermissions
        );


      /*
       * Apply overrides.
       */

      Object.entries(
        overrides
      ).forEach(
        ([permission, allowed]) => {

          const typedPermission =
            permission as Permission;


          if (allowed === true) {

            effective.add(
              typedPermission
            );

          }


          if (allowed === false) {

            effective.delete(
              typedPermission
            );

          }

        }
      );


      return Array.from(
        effective
      );

    }, [currentUser]);


  /* =======================================================
     HAS PERMISSION
  ======================================================= */

  const hasPermission = useCallback(
    (
      permission: Permission
    ): boolean => {

      if (!currentUser) {
        return false;
      }


      /*
       * Super Admin or Owner has full access.
       */

      if (
        currentUser.isSuperAdmin ||
        currentUser.role === 'owner'
      ) {

        return true;

      }


      /*
       * Check school-specific override
       * before default role permission.
       */

      const override =
        currentUser
          .permissionOverrides?.[
            permission
          ];


      if (
        override !== undefined
      ) {

        return override;

      }


      /*
       * Check default role permissions.
       */

      const rolePermissions =
        getRolePermissions(
          currentUser.role
        );


      return rolePermissions.includes(
        permission
      );

    },
    [currentUser]
  );


  /* =======================================================
     HAS ANY PERMISSION
  ======================================================= */

  const hasAnyPermission =
    useCallback(
      (
        permissions: Permission[]
      ): boolean => {

        return permissions.some(
          (permission) =>
            hasPermission(permission)
        );

      },
      [hasPermission]
    );


  /* =======================================================
     HAS ALL PERMISSIONS
  ======================================================= */

  const hasAllPermissions =
    useCallback(
      (
        permissions: Permission[]
      ): boolean => {

        return permissions.every(
          (permission) =>
            hasPermission(permission)
        );

      },
      [hasPermission]
    );


  /* =======================================================
     LAST SYNCED
  ======================================================= */

  const setLastSyncedAt =
    useCallback(
      (value: Date | null) => {

        setLastSyncedAtState(
          value
        );


        if (value) {

          localStorage.setItem(
            STORAGE_KEYS.LAST_SYNCED_AT,
            value.toISOString()
          );

        } else {

          localStorage.removeItem(
            STORAGE_KEYS.LAST_SYNCED_AT
          );

        }

      },
      []
    );


  /* =======================================================
     ONLINE / OFFLINE LISTENERS
  ======================================================= */

  useEffect(() => {

    const handleOnline = () => {

      setIsOnline(true);

    };


    const handleOffline = () => {

      setIsOnline(false);

    };


    window.addEventListener(
      'online',
      handleOnline
    );

    window.addEventListener(
      'offline',
      handleOffline
    );


    return () => {

      window.removeEventListener(
        'online',
        handleOnline
      );

      window.removeEventListener(
        'offline',
        handleOffline
      );

    };

  }, []);


  /* =======================================================
     CONTEXT VALUE
  ======================================================= */

  const contextValue: AppContextType = {

    /* Theme */

    darkMode,

    toggleTheme,


    /* Language */

    language,

    setLanguage,


    /* User */

    currentUser,

    setCurrentUser,

    clearCurrentUser,


    /* Role */

    role,


    /* Permissions */

    hasPermission,

    hasAnyPermission,

    hasAllPermissions,

    getEffectivePermissions,


    /* Network */

    isOnline,

    isOffline:
      !isOnline,


    /* Sync */

    isSyncing,

    setIsSyncing,

    lastSyncedAt,

    setLastSyncedAt,

  };


  /* =======================================================
     PROVIDER
  ======================================================= */

  return (

    <AppContext.Provider
      value={contextValue}
    >

      <div
        className={
          darkMode
            ? 'dark bg-[#0B1120] text-white min-h-screen'
            : 'light bg-slate-50 text-slate-900 min-h-screen'
        }
      >

        {children}

      </div>

    </AppContext.Provider>

  );
};


/* =========================================================
   HOOK
========================================================= */

export const useApp = () => {

  const context =
    useContext(AppContext);


  if (!context) {

    throw new Error(
      'useApp must be used within an AppProvider'
    );

  }


  return context;

};