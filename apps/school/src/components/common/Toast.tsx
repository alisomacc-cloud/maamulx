import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

type ToastType =
  | "success"
  | "error"
  | "warning"
  | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  title?: string;
  duration?: number;
}

interface ToastContextType {
  toast: {
    success: (
      message: string,
      title?: string
    ) => void;

    error: (
      message: string,
      title?: string
    ) => void;

    warning: (
      message: string,
      title?: string
    ) => void;

    info: (
      message: string,
      title?: string
    ) => void;
  };

  removeToast: (id: string) => void;

  clearToasts: () => void;
}

const ToastContext =
  createContext<ToastContextType | null>(null);

/* =========================================================
   GLOBAL TOAST BRIDGE
   ---------------------------------------------------------
   Allows code such as:

   showSuccess("Saved successfully");
   showError("Something went wrong");
   showWarning("Please check...");
   showInfo("Information...");

   This is useful when a component does not want to call
   useToast() directly.
========================================================= */

type ToastFunction = (
  message: string,
  title?: string
) => void;

let globalShowSuccess: ToastFunction | null = null;
let globalShowError: ToastFunction | null = null;
let globalShowWarning: ToastFunction | null = null;
let globalShowInfo: ToastFunction | null = null;

export function showSuccess(
  message: string,
  title?: string
) {
  if (globalShowSuccess) {
    globalShowSuccess(message, title);
    return;
  }

  console.warn(
    "[Toast] ToastProvider is not mounted.",
    message
  );
}

export function showError(
  message: string,
  title?: string
) {
  if (globalShowError) {
    globalShowError(message, title);
    return;
  }

  console.error(
    "[Toast] ToastProvider is not mounted.",
    message
  );
}

export function showWarning(
  message: string,
  title?: string
) {
  if (globalShowWarning) {
    globalShowWarning(message, title);
    return;
  }

  console.warn(
    "[Toast] ToastProvider is not mounted.",
    message
  );
}

export function showInfo(
  message: string,
  title?: string
) {
  if (globalShowInfo) {
    globalShowInfo(message, title);
    return;
  }

  console.info(
    "[Toast] ToastProvider is not mounted.",
    message
  );
}

/* =========================================================
   PROVIDER
========================================================= */

export function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [items, setItems] =
    useState<ToastItem[]>([]);

  const timersRef = useRef<
    Record<string, ReturnType<typeof setTimeout>>
  >({});

  /* -------------------------------------------------------
     Remove Toast
  ------------------------------------------------------- */

  const removeToast = useCallback(
    (id: string) => {
      setItems((prev) =>
        prev.filter((item) => item.id !== id)
      );

      const timer = timersRef.current[id];

      if (timer) {
        clearTimeout(timer);
        delete timersRef.current[id];
      }
    },
    []
  );

  /* -------------------------------------------------------
     Clear All
  ------------------------------------------------------- */

  const clearToasts = useCallback(() => {
    setItems([]);

    Object.values(timersRef.current).forEach(
      (timer) => clearTimeout(timer)
    );

    timersRef.current = {};
  }, []);

  /* -------------------------------------------------------
     Generate ID
  ------------------------------------------------------- */

  const createId = () => {
    try {
      if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
      ) {
        return crypto.randomUUID();
      }
    } catch {
      // fallback below
    }

    return `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;
  };

  /* -------------------------------------------------------
     Show Toast
  ------------------------------------------------------- */

  const show = useCallback(
    (
      type: ToastType,
      message: string,
      title?: string,
      duration = 4000
    ) => {
      const id = createId();

      const newToast: ToastItem = {
        id,
        type,
        message,
        title,
        duration,
      };

      setItems((prev) => {
        // Prevent too many notifications
        const next = [...prev, newToast];

        if (next.length > 5) {
          const oldest = next[0];

          const timer =
            timersRef.current[oldest.id];

          if (timer) {
            clearTimeout(timer);
            delete timersRef.current[oldest.id];
          }

          return next.slice(-5);
        }

        return next;
      });

      const timer = setTimeout(() => {
        setItems((prev) =>
          prev.filter(
            (item) => item.id !== id
          )
        );

        delete timersRef.current[id];
      }, duration);

      timersRef.current[id] = timer;
    },
    []
  );

  /* -------------------------------------------------------
     Toast Methods
  ------------------------------------------------------- */

  const success = useCallback(
    (
      message: string,
      title = "Success"
    ) => {
      show(
        "success",
        message,
        title
      );
    },
    [show]
  );

  const error = useCallback(
    (
      message: string,
      title = "Error"
    ) => {
      show(
        "error",
        message,
        title
      );
    },
    [show]
  );

  const warning = useCallback(
    (
      message: string,
      title = "Warning"
    ) => {
      show(
        "warning",
        message,
        title
      );
    },
    [show]
  );

  const info = useCallback(
    (
      message: string,
      title = "Information"
    ) => {
      show(
        "info",
        message,
        title
      );
    },
    [show]
  );

  /* -------------------------------------------------------
     Register Global Functions
  ------------------------------------------------------- */

  useEffect(() => {
    globalShowSuccess = success;
    globalShowError = error;
    globalShowWarning = warning;
    globalShowInfo = info;

    return () => {
      globalShowSuccess = null;
      globalShowError = null;
      globalShowWarning = null;
      globalShowInfo = null;
    };
  }, [
    success,
    error,
    warning,
    info,
  ]);

  /* -------------------------------------------------------
     Cleanup Timers
  ------------------------------------------------------- */

  useEffect(() => {
    return () => {
      Object.values(
        timersRef.current
      ).forEach((timer) => {
        clearTimeout(timer);
      });

      timersRef.current = {};
    };
  }, []);

  /* -------------------------------------------------------
     Context
  ------------------------------------------------------- */

  const contextValue =
    useMemo<ToastContextType>(
      () => ({
        toast: {
          success,
          error,
          warning,
          info,
        },
        removeToast,
        clearToasts,
      }),
      [
        success,
        error,
        warning,
        info,
        removeToast,
        clearToasts,
      ]
    );

  return (
    <ToastContext.Provider
      value={contextValue}
    >
      {children}

      {/* ===================================================
          TOAST CONTAINER
      =================================================== */}

      <div
        className="
          fixed
          top-5
          right-5
          z-[99999]
          w-[390px]
          max-w-[calc(100vw-32px)]
          space-y-3
          pointer-events-none
        "
      >
        {items.map((item) => (
          <ToastCard
            key={item.id}
            item={item}
            onClose={() =>
              removeToast(item.id)
            }
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* =========================================================
   TOAST CARD
========================================================= */

function ToastCard({
  item,
  onClose,
}: {
  item: ToastItem;
  onClose: () => void;
}) {
  const config = {
    success: {
      icon: CheckCircle2,
      label: "Success",
      wrapper:
        "border-emerald-400/20 bg-emerald-950/80",
      iconBox:
        "bg-emerald-500/15 text-emerald-400",
      title:
        "text-emerald-300",
      progress:
        "bg-emerald-400",
    },

    error: {
      icon: XCircle,
      label: "Error",
      wrapper:
        "border-rose-400/20 bg-rose-950/80",
      iconBox:
        "bg-rose-500/15 text-rose-400",
      title:
        "text-rose-300",
      progress:
        "bg-rose-400",
    },

    warning: {
      icon: AlertTriangle,
      label: "Warning",
      wrapper:
        "border-amber-400/20 bg-amber-950/80",
      iconBox:
        "bg-amber-500/15 text-amber-400",
      title:
        "text-amber-300",
      progress:
        "bg-amber-400",
    },

    info: {
      icon: Info,
      label: "Information",
      wrapper:
        "border-sky-400/20 bg-sky-950/80",
      iconBox:
        "bg-sky-500/15 text-sky-400",
      title:
        "text-sky-300",
      progress:
        "bg-sky-400",
    },
  }[item.type];

  const Icon = config.icon;

  return (
    <div
      className={`
        pointer-events-auto
        relative
        overflow-hidden
        rounded-2xl
        border
        ${config.wrapper}
        shadow-2xl
        backdrop-blur-2xl
        p-4
        animate-[toastIn_.3s_ease-out]
      `}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}

        <div
          className={`
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            ${config.iconBox}
          `}
        >
          <Icon
            size={20}
            strokeWidth={2.5}
          />
        </div>

        {/* Content */}

        <div className="min-w-0 flex-1">
          <div
            className={`
              text-sm
              font-bold
              ${config.title}
            `}
          >
            {item.title ||
              config.label}
          </div>

          <p className="mt-1 text-sm leading-5 text-slate-300 break-words">
            {item.message}
          </p>
        </div>

        {/* Close */}

        <button
          type="button"
          onClick={onClose}
          className="
            flex
            h-7
            w-7
            shrink-0
            items-center
            justify-center
            rounded-lg
            text-slate-500
            transition
            hover:bg-white/10
            hover:text-white
          "
          aria-label="Close notification"
        >
          <X size={16} />
        </button>
      </div>

      {/* Progress */}

      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/5">
        <div
          className={`
            h-full
            ${config.progress}
            opacity-70
            animate-[toastProgress_4s_linear_forwards]
          `}
        />
      </div>
    </div>
  );
}

/* =========================================================
   HOOK
========================================================= */

export function useToast() {
  const context =
    useContext(ToastContext);

  if (!context) {
    throw new Error(
      "useToast must be used inside ToastProvider. Wrap your app with <ToastProvider>."
    );
  }

  return context;
}