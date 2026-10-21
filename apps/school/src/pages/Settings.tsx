import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Save,
  RotateCcw,
  Upload,
  Eye,
  Palette,
  School,
  Globe2,
  GraduationCap,
  FileText,
  Monitor,
  Settings as SettingsIcon,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Wifi,
  WifiOff,
  ChevronDown,
  Check,
  Sparkles,
} from "lucide-react";

import { useApp } from "../contexts/AppContext";
import { supabase } from "../lib/supabase";

import StudentIdCard from "../components/admissions/StudentIdCard";
import type { StudentIdCardProps } from "../components/admissions/admissionTypes";

import {
  getAuthCacheOffline,
  getOfflineSchoolProfile,
  getOfflineSchoolSettings,
  saveSchoolProfileOffline,
  saveSchoolSettingsOffline,
  updateSchoolProfileOffline,
  updateSchoolSettingsOffline,
  createSchoolSettingsOffline,
} from "../offline/offlineData";

import { NetworkSensor } from "../components/common/NetworkSensor";
import { CustomLoader } from "../components/common/CustomLoader";

import {
  showSuccess,
  showError,
  showWarning,
} from "../components/common/Toast";

/* =========================================================
   TYPES
========================================================= */

type TabKey =
  | "profile"
  | "landing"
  | "academic"
  | "documents"
  | "appearance"
  | "system";

type IdCardColors = {
  primaryColor: string;
  primaryDarkColor: string;
  primaryLightColor: string;
  accentColor: string;
  borderColor: string;
  fontColor: string;
  mutedColor: string;
  footerColor: string;
  backgroundColor: string;
};

type SchoolProfile = {
  id: string;
  business_id: string;
  school_name: string;
  school_code: string;
  principal_name: string;
  email: string;
  phone: string;
  logo_url: string;
  website: string;
  address: string;
  city: string;
  country: string;
  academic_year: string;
  timezone: string;
  currency: string;
  status: string;
  school_type: string;
  [key: string]: any;
};

type SchoolSettings = {
  id: string;
  school_id: string;
  logo_url: string;
  favicon_url: string;
  calendar_system: "ethiopian" | "gregorian";
  academic_year: string;
  current_term: string;
  id_card_settings: IdCardColors;
  exam_ticket_settings: Record<string, any>;
  grade_report_settings: Record<string, any>;
  document_settings: {
    showWebsite: boolean;
    showSchoolLogo: boolean;
    showSchoolEmail: boolean;
    showSchoolPhone: boolean;
    showSchoolAddress: boolean;
    [key: string]: any;
  };
  settings: Record<string, any>;
  [key: string]: any;
};

type ColorPreset = {
  id: string;
  name: string;
  color: string;
};

/* =========================================================
   DEFAULT COLORS
========================================================= */

const DEFAULT_ID_CARD_COLORS: IdCardColors = {
  primaryColor: "#2563EB",
  primaryDarkColor: "#1E3A8A",
  primaryLightColor: "#3B82F6",
  accentColor: "#3B82F6",
  borderColor: "#CFE0FA",
  fontColor: "#123B78",
  mutedColor: "#475569",
  footerColor: "#06285A",
  backgroundColor: "#FFFFFF",
};

/* =========================================================
   COLOR PRESETS
========================================================= */

const COLOR_PRESETS: ColorPreset[] = [
  {
    id: "blue",
    name: "Blue",
    color: "#2563EB",
  },
  {
    id: "indigo",
    name: "Indigo",
    color: "#4F46E5",
  },
  {
    id: "emerald",
    name: "Emerald",
    color: "#059669",
  },
  {
    id: "teal",
    name: "Teal",
    color: "#0D9488",
  },
  {
    id: "purple",
    name: "Purple",
    color: "#7C3AED",
  },
  {
    id: "orange",
    name: "Orange",
    color: "#EA580C",
  },
  {
    id: "rose",
    name: "Rose",
    color: "#E11D48",
  },
  {
    id: "red",
    name: "Red",
    color: "#DC2626",
  },
];

const BACKGROUND_PRESETS = [
  {
    id: "white",
    name: "White",
    color: "#FFFFFF",
  },
  {
    id: "soft",
    name: "Soft",
    color: "#F8FAFC",
  },
  {
    id: "cream",
    name: "Cream",
    color: "#FFFCF5",
  },
];

/* =========================================================
   DEFAULT OTHER SETTINGS
========================================================= */

const DEFAULT_DOCUMENT_SETTINGS = {
  showWebsite: true,
  showSchoolLogo: true,
  showSchoolEmail: true,
  showSchoolPhone: true,
  showSchoolAddress: true,
};

const DEFAULT_LANDING_PAGE = {
  enabled: true,
  title: "Welcome to our school",
  subtitle: "Quality education, strong values, better future.",
  showServices: true,
  showStudents: true,
  showParents: true,
  showAbout: true,
};

/* =========================================================
   TABS
========================================================= */

const TABS: Array<{
  id: TabKey;
  label: string;
  icon: React.ElementType;
}> = [
  { id: "profile", label: "Profile", icon: School },
  { id: "landing", label: "Landing Page", icon: Globe2 },
  { id: "academic", label: "Academic", icon: GraduationCap },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "system", label: "System", icon: SettingsIcon },
];

/* =========================================================
   COLOR HELPERS
========================================================= */

const isValidHex = (value: string) =>
  /^#[0-9A-Fa-f]{6}$/.test(value);

const hexToRgb = (hex: string) => {
  const clean = hex.replace("#", "");

  if (clean.length !== 6) {
    return { r: 37, g: 99, b: 235 };
  }

  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
};

const rgbToHex = (r: number, g: number, b: number) => {
  const clamp = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value)));

  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
};

const mixColors = (
  color1: string,
  color2: string,
  amount: number
) => {
  const a = hexToRgb(color1);
  const b = hexToRgb(color2);

  return rgbToHex(
    a.r + (b.r - a.r) * amount,
    a.g + (b.g - a.g) * amount,
    a.b + (b.b - a.b) * amount
  );
};

/**
 * Generates the complete ID card palette
 * from only:
 * - Primary
 * - Background
 */
const generateIdCardColors = (
  primaryColor: string,
  backgroundColor: string
): IdCardColors => {
  const safePrimary = isValidHex(primaryColor)
    ? primaryColor.toUpperCase()
    : DEFAULT_ID_CARD_COLORS.primaryColor;

  const safeBackground = isValidHex(backgroundColor)
    ? backgroundColor.toUpperCase()
    : DEFAULT_ID_CARD_COLORS.backgroundColor;

  return {
    primaryColor: safePrimary,

    primaryDarkColor: mixColors(
      safePrimary,
      "#000000",
      0.38
    ),

    primaryLightColor: mixColors(
      safePrimary,
      "#FFFFFF",
      0.25
    ),

    accentColor: safePrimary,

    borderColor: mixColors(
      safePrimary,
      "#FFFFFF",
      0.78
    ),

    fontColor: mixColors(
      safePrimary,
      "#000000",
      0.58
    ),

    mutedColor: "#64748B",

    footerColor: mixColors(
      safePrimary,
      "#000000",
      0.68
    ),

    backgroundColor: safeBackground,
  };
};

/* =========================================================
   NORMALIZE PROFILE
========================================================= */

const normalizeProfile = (school: any): SchoolProfile => ({
  id: school?.id || "",
  business_id: school?.business_id || "",
  school_name: school?.school_name || "",
  school_code: school?.school_code || "",
  principal_name: school?.principal_name || "",
  email: school?.email || "",
  phone: school?.phone || "",
  logo_url: school?.logo_url || "",
  website: school?.website || "",
  address: school?.address || "",
  city: school?.city || "",
  country: school?.country || "Ethiopia",
  academic_year: school?.academic_year || "2019",
  timezone: school?.timezone || "Africa/Addis_Ababa",
  currency: school?.currency || "ETB",
  status: school?.status || "active",
  school_type: school?.school_type || "",
});

/* =========================================================
   NORMALIZE SETTINGS
========================================================= */

const normalizeSettings = (
  settings: any,
  schoolId: string
): SchoolSettings => {
  const savedColors = {
    ...DEFAULT_ID_CARD_COLORS,
    ...(settings?.id_card_settings || {}),
  };

  /**
   * Backward compatibility:
   * If old settings exist, we keep the primary/background
   * and regenerate the rest automatically.
   */
  const primaryColor =
    isValidHex(savedColors.primaryColor)
      ? savedColors.primaryColor
      : DEFAULT_ID_CARD_COLORS.primaryColor;

  const backgroundColor =
    isValidHex(savedColors.backgroundColor)
      ? savedColors.backgroundColor
      : DEFAULT_ID_CARD_COLORS.backgroundColor;

  const generatedColors = generateIdCardColors(
    primaryColor,
    backgroundColor
  );

  return {
    id: settings?.id || "",
    school_id: settings?.school_id || schoolId,

    logo_url: settings?.logo_url || "",
    favicon_url: settings?.favicon_url || "",

    calendar_system:
      settings?.calendar_system === "gregorian"
        ? "gregorian"
        : "ethiopian",

    academic_year:
      settings?.academic_year || "2019",

    current_term:
      settings?.current_term || "1",

    id_card_settings: generatedColors,

    exam_ticket_settings: {
      showLogo: true,
      fontColor: "#123B78",
      showQrCode: true,
      accentColor: "#3B82F6",
      borderColor: "#CFE0FA",
      primaryColor: "#2563EB",
      backgroundColor: "#FFFFFF",
      primaryDarkColor: "#1E3A8A",
      showStudentPhoto: true,
      ...(settings?.exam_ticket_settings || {}),
    },

    grade_report_settings: {
      showLogo: true,
      fontColor: "#123B78",
      accentColor: "#3B82F6",
      borderColor: "#CFE0FA",
      primaryColor: "#2563EB",
      backgroundColor: "#FFFFFF",
      primaryDarkColor: "#1E3A8A",
      showStudentPhoto: true,
      showTeacherSignature: true,
      showPrincipalSignature: true,
      ...(settings?.grade_report_settings || {}),
    },

    document_settings: {
      ...DEFAULT_DOCUMENT_SETTINGS,
      ...(settings?.document_settings || {}),
    },

    settings: {
      landing_page: DEFAULT_LANDING_PAGE,
      appearance: {},
      ...(settings?.settings || {}),
    },
  };
};

/* =========================================================
   SETTINGS COMPONENT
========================================================= */

const Settings: React.FC = () => {
  const {
    darkMode,
    language,
    currentUser,
    isOnline,
    setIsSyncing,
    setLastSyncedAt,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] =
    useState<TabKey>("profile");

  const [profile, setProfile] =
    useState<SchoolProfile | null>(null);

  const [settings, setSettings] =
    useState<SchoolSettings | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [previewOpen, setPreviewOpen] =
    useState(false);

  const [customColor, setCustomColor] =
    useState("#2563EB");

  const [showCustomColor, setShowCustomColor] =
    useState(false);

  const currentLanguage =
    language === "en" || language === "am"
      ? language
      : "so";

  /* =======================================================
     LABELS
  ======================================================= */

  const labels = useMemo(() => {
    if (currentLanguage === "en") {
      return {
        settings: "Settings",
        subtitle:
          "Manage your school profile, documents, branding and system preferences.",
        save: "Save changes",
        reset: "Reset design",
        preview: "Live preview",
        saved: "Settings saved successfully.",
        offline:
          "Changes are saved locally and will sync when you are online.",
      };
    }

    if (currentLanguage === "am") {
      return {
        settings: "ቅንብሮች",
        subtitle:
          "የትምህርት ቤት መገለጫ፣ ሰነዶች እና የስርዓት ቅንብሮችን ያስተዳድሩ።",
        save: "ለውጦችን አስቀምጥ",
        reset: "ንድፉን መልስ",
        preview: "ቅድመ እይታ",
        saved: "ቅንብሮች በተሳካ ሁኔታ ተቀምጠዋል።",
        offline:
          "ለውጦቹ በአካባቢው ተቀምጠዋል።",
      };
    }

    return {
      settings: "Settings",
      subtitle:
        "Maamul xogta dugsiga, dukumentiyada, muuqaalka iyo system-ka.",
      save: "Kaydi isbeddellada",
      reset: "Dib u celi design-ka",
      preview: "Eeg preview",
      saved:
        "Settings-ka si guul leh ayaa loo kaydiyay.",
      offline:
        "Isbeddellada gudaha ayaa la kaydiyay; marka internet-ku soo laabto way sync-garayn doonaan.",
    };
  }, [currentLanguage]);

  /* =======================================================
     SCHOOL ID
  ======================================================= */

  const schoolId =
    currentUser?.schoolId ||
    (currentUser as any)?.school_id ||
    "";

  /* =======================================================
     LOAD SETTINGS
  ======================================================= */

  const loadSettings = async () => {
    if (!schoolId) {
      setLoading(false);

      showError(
        "Account-kaaga school_id kuma xirna.",
        "Settings"
      );

      return;
    }

    setLoading(true);

    try {
      if (isOnline) {
        const [
          schoolResult,
          settingsResult,
        ] = await Promise.all([
          supabase
            .from("schools")
            .select("*")
            .eq("id", schoolId)
            .single(),

          supabase
            .from("school_settings")
            .select("*")
            .eq("school_id", schoolId)
            .maybeSingle(),
        ]);

        if (schoolResult.error) {
          throw schoolResult.error;
        }

        if (settingsResult.error) {
          throw settingsResult.error;
        }

        const normalizedProfile =
          normalizeProfile(schoolResult.data);

        const normalizedSettings =
          normalizeSettings(
            settingsResult.data || {
              school_id: schoolId,
            },
            schoolId
          );

        setProfile(normalizedProfile);
        setSettings(normalizedSettings);

        setCustomColor(
          normalizedSettings.id_card_settings.primaryColor
        );

        await saveSchoolProfileOffline(
          normalizedProfile
        );

        await saveSchoolSettingsOffline(
          normalizedSettings
        );
      } else {
        const [
          offlineProfile,
          offlineSettings,
        ] = await Promise.all([
          getOfflineSchoolProfile(schoolId),
          getOfflineSchoolSettings(schoolId),
        ]);

        if (!offlineProfile) {
          const authCache =
            await getAuthCacheOffline();

          const cachedSchoolId =
            (authCache?.user as any)?.schoolId ||
            (authCache?.user as any)?.school_id;

          if (
            cachedSchoolId &&
            cachedSchoolId !== schoolId
          ) {
            throw new Error(
              "Cached school profile does not match the current school."
            );
          }
        }

        const normalizedProfile =
          normalizeProfile(
            offlineProfile || {}
          );

        const normalizedSettings =
          normalizeSettings(
            offlineSettings || {},
            schoolId
          );

        setProfile(normalizedProfile);
        setSettings(normalizedSettings);

        setCustomColor(
          normalizedSettings.id_card_settings.primaryColor
        );
      }
    } catch (error: any) {
      console.error(
        "Settings load error:",
        error
      );

      try {
        const [
          offlineProfile,
          offlineSettings,
        ] = await Promise.all([
          getOfflineSchoolProfile(schoolId),
          getOfflineSchoolSettings(schoolId),
        ]);

        if (
          offlineProfile ||
          offlineSettings
        ) {
          const normalizedProfile =
            normalizeProfile(
              offlineProfile || {}
            );

          const normalizedSettings =
            normalizeSettings(
              offlineSettings || {},
              schoolId
            );

          setProfile(normalizedProfile);
          setSettings(normalizedSettings);

          setCustomColor(
            normalizedSettings.id_card_settings
              .primaryColor
          );

          showWarning(
            labels.offline,
            "Offline mode"
          );

          return;
        }
      } catch (offlineError) {
        console.error(
          "Offline settings fallback error:",
          offlineError
        );
      }

      showError(
        error?.message ||
          "Settings lama soo gelin karin.",
        "Settings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();

    // schoolId/isOnline intentionally control reloads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, isOnline]);

  /* =======================================================
     PROFILE UPDATE
  ======================================================= */

  const updateProfile = (
    field: keyof SchoolProfile,
    value: string
  ) => {
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            [field]: value,
          }
        : prev
    );
  };

  /* =======================================================
     SETTINGS UPDATE
  ======================================================= */

  const updateSettings = (
    field: keyof SchoolSettings,
    value: any
  ) => {
    setSettings((prev) =>
      prev
        ? {
            ...prev,
            [field]: value,
          }
        : prev
    );
  };

  /* =======================================================
     APPLY ID CARD COLORS
  ======================================================= */

  const applyIdCardColors = (
    primaryColor: string,
    backgroundColor?: string
  ) => {
    if (!settings) return;

    const currentBackground =
      backgroundColor ||
      settings.id_card_settings.backgroundColor ||
      "#FFFFFF";

    const colors =
      generateIdCardColors(
        primaryColor,
        currentBackground
      );

    setSettings((prev) =>
      prev
        ? {
            ...prev,
            id_card_settings: colors,
          }
        : prev
    );

    setCustomColor(primaryColor);
  };

  /* =======================================================
     PRESET COLOR
  ======================================================= */

  const applyColorPreset = (
    preset: ColorPreset
  ) => {
    applyIdCardColors(
      preset.color,
      settings?.id_card_settings.backgroundColor ||
        "#FFFFFF"
    );

    setShowCustomColor(false);
  };

  /* =======================================================
     CUSTOM COLOR
  ======================================================= */

  const applyCustomColor = () => {
    if (!isValidHex(customColor)) {
      showError(
        "Fadlan geli HEX color sax ah sida #2563EB.",
        "ID Card"
      );

      return;
    }

    applyIdCardColors(
      customColor.toUpperCase(),
      settings?.id_card_settings.backgroundColor ||
        "#FFFFFF"
    );
  };

  /* =======================================================
     BACKGROUND COLOR
  ======================================================= */

  const applyBackgroundColor = (
    backgroundColor: string
  ) => {
    if (!settings) return;

    const primary =
      settings.id_card_settings.primaryColor;

    const colors =
      generateIdCardColors(
        primary,
        backgroundColor
      );

    setSettings((prev) =>
      prev
        ? {
            ...prev,
            id_card_settings: colors,
          }
        : prev
    );
  };

  /* =======================================================
     RESET
  ======================================================= */

  const resetIdCardColors = () => {
    const colors =
      generateIdCardColors(
        DEFAULT_ID_CARD_COLORS.primaryColor,
        DEFAULT_ID_CARD_COLORS.backgroundColor
      );

    setSettings((prev) =>
      prev
        ? {
            ...prev,
            id_card_settings: colors,
          }
        : prev
    );

    setCustomColor(
      DEFAULT_ID_CARD_COLORS.primaryColor
    );

    setShowCustomColor(false);
  };

  /* =======================================================
     LOGO UPLOAD
  ======================================================= */

  const uploadLogo = async (file: File) => {
    if (!profile || !settings) return;

    if (!file.type.startsWith("image/")) {
      showError(
        "Fadlan dooro image file sax ah.",
        "Logo"
      );

      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showError(
        "Logo-gu waa inuu ka yaraadaa 2MB.",
        "Logo"
      );

      return;
    }

    if (!isOnline) {
      showWarning(
        "Logo upload-ku wuxuu u baahan yahay internet. Xogta kale offline waad kaydin kartaa.",
        "Offline"
      );

      return;
    }

    setUploading(true);

    try {
      const extension =
        file.name
          .split(".")
          .pop()
          ?.toLowerCase() || "png";

      const path =
        `${schoolId}/logo-${Date.now()}.${extension}`;

      const {
        error: uploadError,
      } = await supabase.storage
        .from("school-assets")
        .upload(
          path,
          file,
          {
            upsert: true,
            contentType: file.type,
            cacheControl: "3600",
          }
        );

      if (uploadError) {
        throw uploadError;
      }

      const { data } =
        supabase.storage
          .from("school-assets")
          .getPublicUrl(path);

      const publicUrl =
        data.publicUrl;

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              logo_url: publicUrl,
            }
          : prev
      );

      setSettings((prev) =>
        prev
          ? {
              ...prev,
              logo_url: publicUrl,
            }
          : prev
      );

      showSuccess(
        "Logo-ga waa la upload-gareeyay. Riix Save si loo kaydiyo.",
        "Logo"
      );
    } catch (error: any) {
      console.error(
        "Logo upload error:",
        error
      );

      showError(
        error?.message ||
          "Logo-ga lama upload-gareyn.",
        "Logo"
      );
    } finally {
      setUploading(false);
    }
  };

  /* =======================================================
     SAVE ALL
  ======================================================= */

  const saveAll = async () => {
    if (!profile || !settings) return;

    if (!schoolId) {
      showError(
        "School ID lama helin.",
        "Settings"
      );

      return;
    }

    const colors =
      settings.id_card_settings;

    const editableColors = [
      ["primaryColor", colors.primaryColor],
      ["backgroundColor", colors.backgroundColor],
    ];

    const invalidColor =
      editableColors.find(
        ([, value]) =>
          !isValidHex(value as string)
      );

    if (invalidColor) {
      showError(
        `${invalidColor[0]} waa inuu noqdaa HEX color sida #2563EB.`,
        "ID Card"
      );

      return;
    }

    setSaving(true);
    setIsSyncing(true);

    try {
      const timestamp =
        new Date().toISOString();

      const schoolPayload = {
        school_name:
          profile.school_name.trim(),

        school_code:
          profile.school_code.trim() ||
          null,

        principal_name:
          profile.principal_name.trim() ||
          null,

        email:
          profile.email.trim() || null,

        phone:
          profile.phone.trim() || null,

        logo_url:
          profile.logo_url.trim() || null,

        website:
          profile.website.trim() || null,

        address:
          profile.address.trim() || null,

        city:
          profile.city.trim() || null,

        country:
          profile.country.trim() ||
          "Ethiopia",

        academic_year:
          profile.academic_year.trim() ||
          "2019",

        timezone:
          profile.timezone.trim() ||
          "Africa/Addis_Ababa",

        currency:
          profile.currency.trim() ||
          "ETB",

        school_type:
          profile.school_type.trim() ||
          null,

        updated_at:
          timestamp,
      };

      const settingsPayload = {
        school_id: schoolId,

        logo_url:
          settings.logo_url ||
          profile.logo_url ||
          null,

        favicon_url:
          settings.favicon_url ||
          null,

        calendar_system:
          settings.calendar_system,

        academic_year:
          settings.academic_year ||
          profile.academic_year ||
          "2019",

        current_term:
          settings.current_term || "1",

        id_card_settings:
          settings.id_card_settings,

        exam_ticket_settings:
          settings.exam_ticket_settings,

        grade_report_settings:
          settings.grade_report_settings,

        document_settings:
          settings.document_settings,

        settings:
          settings.settings,

        updated_at:
          timestamp,
      };

      /* ===============================================
         ONLINE
      =============================================== */

      if (isOnline) {
        const schoolUpdate =
          await supabase
            .from("schools")
            .update(schoolPayload)
            .eq("id", schoolId);

        if (schoolUpdate.error) {
          throw schoolUpdate.error;
        }

        const settingsUpsert =
          await supabase
            .from("school_settings")
            .upsert(
              {
                ...(settings.id
                  ? { id: settings.id }
                  : {}),
                ...settingsPayload,
              },
              {
                onConflict:
                  "school_id",
              }
            )
            .select()
            .single();

        if (settingsUpsert.error) {
          throw settingsUpsert.error;
        }

        const savedSettings =
          normalizeSettings(
            settingsUpsert.data,
            schoolId
          );

        const savedProfile =
          normalizeProfile({
            ...profile,
            ...schoolPayload,
          });

        setProfile(savedProfile);
        setSettings(savedSettings);

        setCustomColor(
          savedSettings.id_card_settings
            .primaryColor
        );

        await saveSchoolProfileOffline(
          savedProfile
        );

        await saveSchoolSettingsOffline(
          savedSettings
        );

        setLastSyncedAt(
          new Date()
        );

        showSuccess(
          labels.saved,
          "Settings"
        );
      }

      /* ===============================================
         OFFLINE
      =============================================== */

      else {
        if (!profile.id) {
          throw new Error(
            "Offline school profile lama helin."
          );
        }

        await updateSchoolProfileOffline(
          schoolId,
          schoolPayload
        );

        if (settings.id) {
          await updateSchoolSettingsOffline(
            settings.id,
            schoolId,
            settingsPayload
          );
        } else {
          await createSchoolSettingsOffline({
            ...settingsPayload,
            id: crypto.randomUUID(),
          });
        }

        const savedProfile =
          normalizeProfile({
            ...profile,
            ...schoolPayload,
          });

        const savedSettings =
          normalizeSettings(
            {
              ...settings,
              ...settingsPayload,
            },
            schoolId
          );

        setProfile(savedProfile);
        setSettings(savedSettings);

        setCustomColor(
          savedSettings.id_card_settings
            .primaryColor
        );

        setLastSyncedAt(
          new Date()
        );

        showSuccess(
          labels.offline,
          "Offline"
        );
      }
    } catch (error: any) {
      console.error(
        "Settings save error:",
        error
      );

      showError(
        error?.message ||
          "Settings lama kaydin.",
        "Settings"
      );
    } finally {
      setSaving(false);
      setIsSyncing(false);
    }
  };

  /* =======================================================
     PREVIEW SCHOOL
  ======================================================= */

  const previewSchool =
    useMemo<StudentIdCardProps["school"]>(
      () => {
        const source =
          profile ||
          ({} as SchoolProfile);

        return {
          id:
            source.id ||
            schoolId ||
            "preview-school",

          school_name:
            source.school_name ||
            "MaamulX School",

          school_code:
            source.school_code ||
            "SCHOOL-001",

          principal_name:
            source.principal_name ||
            "School Principal",

          email:
            source.email ||
            "school@example.com",

          phone:
            source.phone ||
            "+251 900 000 000",

          logo_url:
            source.logo_url ||
            settings?.logo_url ||
            null,

          website:
            source.website ||
            "www.maamulx.com",

          address:
            source.address ||
            "Main Street",

          city:
            source.city ||
            "Jigjiga",

          country:
            source.country ||
            "Ethiopia",

          academic_year:
            settings?.academic_year ||
            source.academic_year ||
            "2019",

          timezone:
            source.timezone ||
            "Africa/Addis_Ababa",

          currency:
            source.currency ||
            "ETB",

          id_card_settings:
            settings?.id_card_settings ||
            DEFAULT_ID_CARD_COLORS,
        };
      },
      [profile, settings, schoolId]
    );

  /* =======================================================
     PREVIEW STUDENT
  ======================================================= */

  const previewStudent =
    useMemo<
      NonNullable<
        StudentIdCardProps["student"]
      >
    >(
      () => ({
        id: "preview-student-001",
        school_id:
          schoolId ||
          "preview-school",
        branch_id: null,
        first_name: "Abdi",
        second_name: "Ahmed",
        last_name: "Mohamed",
        admission_number: "STD-0001",
        photo_url: null,
        gender: "Male",
        date_of_birth:
          "2012-05-18",
        admission_date:
          new Date().toISOString(),
        created_at:
          new Date().toISOString(),
        updated_at:
          new Date().toISOString(),
      } as any),
      [schoolId]
    );

  /* =======================================================
     PREVIEW BRANCH
  ======================================================= */

  const previewBranch =
    useMemo(
      () =>
        ({
          id: "preview-branch",
          school_id:
            schoolId ||
            "preview-school",
          branch_name:
            "Main Campus",
          branch_code: "MAIN",
          status: "active",
          timezone:
            "Africa/Addis_Ababa",
          currency: "ETB",
        } as any),
      [schoolId]
    );

  /* =======================================================
     PREVIEW CLASS
  ======================================================= */

  const previewClass =
    useMemo(
      () =>
        ({
          id: "preview-class",
          school_id:
            schoolId ||
            "preview-school",
          class_name:
            "Grade 8 - A",
          grade: "Grade 8",
          section: "A",
        } as any),
      [schoolId]
    );

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <CustomLoader />
      </div>
    );
  }

  /* =======================================================
     ERROR STATE
  ======================================================= */

  if (!profile || !settings) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <div
          className={`w-full max-w-xl rounded-2xl border p-8 text-center ${
            darkMode
              ? "bg-slate-900 border-slate-800 text-white"
              : "bg-white border-slate-200 text-slate-900"
          }`}
        >
          <School className="w-12 h-12 mx-auto mb-4 text-blue-500" />

          <h2 className="text-xl font-black">
            Settings lama la soo gelin karin
          </h2>

          <p className="mt-2 text-sm opacity-70">
            Hubi school account-ka iyo
            internet/offline cache.
          </p>

          <button
            onClick={() =>
              void loadSettings()
            }
            className="mt-6 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  /* =======================================================
     THEME CLASSES
  ======================================================= */

  const pageClass = darkMode
    ? "bg-[#0B1120] text-white"
    : "bg-slate-50 text-slate-900";

  const cardClass = darkMode
    ? "bg-slate-900 border-slate-800"
    : "bg-white border-slate-200";

  const inputClass = darkMode
    ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
    : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400";

  const mutedClass = darkMode
    ? "text-slate-400"
    : "text-slate-500";

  /* =======================================================
     CURRENT COLORS
  ======================================================= */

  const currentPrimary =
    settings.id_card_settings.primaryColor;

  const currentBackground =
    settings.id_card_settings.backgroundColor;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`min-h-screen ${pageClass}`}
    >
      <NetworkSensor
        darkMode={darkMode}
      />

      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* =================================================
            PAGE HEADER
        ================================================= */}

        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5 mb-6">
          <div>
            <div className="flex items-center gap-3">

              <div className="w-11 h-11 rounded-2xl bg-blue-600/10 text-blue-500 flex items-center justify-center">
                <SettingsIcon className="w-5 h-5" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {labels.settings}
                </h1>

                <p
                  className={`mt-1 text-sm ${mutedClass}`}
                >
                  {labels.subtitle}
                </p>
              </div>

            </div>
          </div>

          <div className="flex items-center gap-3">

            <div
              className={`hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold ${cardClass}`}
            >
              {isOnline ? (
                <Wifi className="w-4 h-4 text-emerald-500" />
              ) : (
                <WifiOff className="w-4 h-4 text-amber-500" />
              )}

              {isOnline
                ? "Online"
                : "Offline"}
            </div>

            <button
              onClick={() =>
                setPreviewOpen(true)
              }
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-bold text-sm transition ${
                darkMode
                  ? "border-slate-700 hover:bg-slate-800"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Eye className="w-4 h-4" />
              {labels.preview}
            </button>

            <button
              disabled={saving}
              onClick={() =>
                void saveAll()
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-black text-sm shadow-lg shadow-blue-600/20"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}

              {labels.save}
            </button>
          </div>
        </div>

        {/* =================================================
            MAIN CARD
        ================================================= */}

        <div
          className={`rounded-2xl border overflow-hidden ${cardClass}`}
        >
          {/* TABS */}

          <div
            className={`flex overflow-x-auto border-b ${
              darkMode
                ? "border-slate-800"
                : "border-slate-200"
            }`}
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;

              const active =
                activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() =>
                    setActiveTab(tab.id)
                  }
                  className={`shrink-0 inline-flex items-center gap-2 px-5 py-4 text-sm font-black border-b-2 transition ${
                    active
                      ? "text-blue-500 border-blue-500"
                      : `border-transparent ${mutedClass} hover:text-blue-500`
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-7">

            {/* =================================================
                PROFILE
            ================================================= */}

            {activeTab === "profile" && (
              <section className="space-y-6">

                <SectionHeader
                  icon={School}
                  title="School Profile"
                  description="Xogta rasmiga ah ee school-ka waxay ka timaaddaa schools table."
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                  <div
                    className={`lg:col-span-1 rounded-2xl border p-5 ${
                      darkMode
                        ? "border-slate-800 bg-slate-950/50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-4">

                      <div className="w-24 h-24 rounded-2xl border overflow-hidden flex items-center justify-center bg-white">
                        {profile.logo_url ? (
                          <img
                            src={profile.logo_url}
                            alt="School logo"
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <ImageIcon className="w-8 h-8 text-slate-400" />
                        )}
                      </div>

                      <div>
                        <p className="font-black">
                          School Logo
                        </p>

                        <p
                          className={`text-xs mt-1 ${mutedClass}`}
                        >
                          PNG/JPG/WebP · max 2MB
                        </p>

                        <button
                          onClick={() =>
                            fileInputRef.current?.click()
                          }
                          disabled={uploading}
                          className="mt-3 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-black disabled:opacity-60"
                        >
                          {uploading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Upload className="w-4 h-4" />
                          )}

                          Upload logo
                        </button>

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          className="hidden"
                          onChange={(e) => {
                            const file =
                              e.target.files?.[0];

                            if (file) {
                              void uploadLogo(
                                file
                              );
                            }

                            e.currentTarget.value =
                              "";
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">

                    <Field
                      label="School Name"
                      value={profile.school_name}
                      onChange={(v) =>
                        updateProfile(
                          "school_name",
                          v
                        )
                      }
                      inputClass={inputClass}
                    />

                    <Field
                      label="School Code"
                      value={profile.school_code}
                      onChange={(v) =>
                        updateProfile(
                          "school_code",
                          v
                        )
                      }
                      inputClass={inputClass}
                    />

                    <Field
                      label="Principal Name"
                      value={profile.principal_name}
                      onChange={(v) =>
                        updateProfile(
                          "principal_name",
                          v
                        )
                      }
                      inputClass={inputClass}
                    />

                    <Field
                      label="Email"
                      type="email"
                      value={profile.email}
                      onChange={(v) =>
                        updateProfile(
                          "email",
                          v
                        )
                      }
                      inputClass={inputClass}
                    />

                    <Field
                      label="Phone"
                      value={profile.phone}
                      onChange={(v) =>
                        updateProfile(
                          "phone",
                          v
                        )
                      }
                      inputClass={inputClass}
                    />

                    <Field
                      label="Website"
                      value={profile.website}
                      onChange={(v) =>
                        updateProfile(
                          "website",
                          v
                        )
                      }
                      inputClass={inputClass}
                    />

                    <Field
                      label="City"
                      value={profile.city}
                      onChange={(v) =>
                        updateProfile(
                          "city",
                          v
                        )
                      }
                      inputClass={inputClass}
                    />

                    <Field
                      label="Country"
                      value={profile.country}
                      onChange={(v) =>
                        updateProfile(
                          "country",
                          v
                        )
                      }
                      inputClass={inputClass}
                    />

                    <div className="md:col-span-2">
                      <Field
                        label="Address"
                        value={profile.address}
                        onChange={(v) =>
                          updateProfile(
                            "address",
                            v
                          )
                        }
                        inputClass={inputClass}
                      />
                    </div>

                  </div>
                </div>
              </section>
            )}

            {/* =================================================
                LANDING
            ================================================= */}

            {activeTab === "landing" && (
              <section className="space-y-6">

                <SectionHeader
                  icon={Globe2}
                  title="Public School Landing Page"
                  description="Settings-kan ayaa kaydsan doona config-ka public school page-ka mustaqbalka."
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                  <ToggleCard
                    title="Enable public page"
                    description="Marka enabled yahay, school-ka wuxuu yeelan karaa public landing page."
                    checked={
                      settings.settings
                        .landing_page?.enabled !==
                      false
                    }
                    onChange={(checked) =>
                      updateSettings(
                        "settings",
                        {
                          ...settings.settings,
                          landing_page: {
                            ...DEFAULT_LANDING_PAGE,
                            ...(settings.settings
                              .landing_page ||
                              {}),
                            enabled:
                              checked,
                          },
                        }
                      )
                    }
                    darkMode={darkMode}
                  />

                  <div
                    className={`rounded-2xl border p-5 ${
                      darkMode
                        ? "border-slate-800 bg-slate-950/40"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <label className="text-xs font-black uppercase tracking-wide opacity-70">
                      Hero Title
                    </label>

                    <input
                      value={
                        settings.settings
                          .landing_page?.title ||
                        ""
                      }
                      onChange={(e) =>
                        updateSettings(
                          "settings",
                          {
                            ...settings.settings,
                            landing_page: {
                              ...DEFAULT_LANDING_PAGE,
                              ...(settings.settings
                                .landing_page ||
                                {}),
                              title:
                                e.target.value,
                            },
                          }
                        )
                      }
                      className={`mt-2 w-full h-11 rounded-xl border px-3 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                    />

                    <label className="mt-4 block text-xs font-black uppercase tracking-wide opacity-70">
                      Hero Subtitle
                    </label>

                    <textarea
                      value={
                        settings.settings
                          .landing_page?.subtitle ||
                        ""
                      }
                      onChange={(e) =>
                        updateSettings(
                          "settings",
                          {
                            ...settings.settings,
                            landing_page: {
                              ...DEFAULT_LANDING_PAGE,
                              ...(settings.settings
                                .landing_page ||
                                {}),
                              subtitle:
                                e.target.value,
                            },
                          }
                        )
                      }
                      className={`mt-2 w-full min-h-24 rounded-xl border px-3 py-3 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                  {[
                    ["showServices", "Services"],
                    ["showStudents", "Students"],
                    ["showParents", "Parents"],
                    ["showAbout", "About"],
                  ].map(
                    ([key, label]) => (
                      <ToggleCard
                        key={key}
                        title={`Show ${label}`}
                        description="Public navigation/section."
                        checked={
                          settings.settings
                            .landing_page?.[
                            key
                          ] !== false
                        }
                        onChange={(checked) =>
                          updateSettings(
                            "settings",
                            {
                              ...settings.settings,
                              landing_page: {
                                ...DEFAULT_LANDING_PAGE,
                                ...(settings.settings
                                  .landing_page ||
                                  {}),
                                [key]:
                                  checked,
                              },
                            }
                          )
                        }
                        darkMode={darkMode}
                      />
                    )
                  )}
                </div>
              </section>
            )}

            {/* =================================================
                ACADEMIC
            ================================================= */}

            {activeTab === "academic" && (
              <section className="space-y-6">

                <SectionHeader
                  icon={GraduationCap}
                  title="Academic Settings"
                  description="Sanad dugsiyeedka Ethiopian Calendar ayaa default ahaan ah 2019."
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                  <SelectField
                    label="Calendar System"
                    value={
                      settings.calendar_system
                    }
                    onChange={(v) =>
                      updateSettings(
                        "calendar_system",
                        v as any
                      )
                    }
                    inputClass={inputClass}
                    options={[
                      {
                        value:
                          "ethiopian",
                        label:
                          "Ethiopian Calendar",
                      },
                      {
                        value:
                          "gregorian",
                        label:
                          "Gregorian Calendar",
                      },
                    ]}
                  />

                  <Field
                    label="Academic Year"
                    value={
                      settings.academic_year
                    }
                    onChange={(v) => {
                      updateSettings(
                        "academic_year",
                        v
                      );

                      updateProfile(
                        "academic_year",
                        v
                      );
                    }}
                    inputClass={inputClass}
                  />

                  <SelectField
                    label="Current Term"
                    value={
                      settings.current_term
                    }
                    onChange={(v) =>
                      updateSettings(
                        "current_term",
                        v
                      )
                    }
                    inputClass={inputClass}
                    options={[
                      {
                        value: "1",
                        label: "Term 1",
                      },
                      {
                        value: "2",
                        label: "Term 2",
                      },
                      {
                        value: "3",
                        label: "Term 3",
                      },
                    ]}
                  />
                </div>

                <div
                  className={`rounded-2xl border p-5 ${
                    darkMode
                      ? "border-slate-800 bg-slate-950/40"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex items-start gap-3">

                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5" />

                    <div>
                      <p className="font-black">
                        Current academic setup
                      </p>

                      <p
                        className={`text-sm mt-1 ${mutedClass}`}
                      >
                        Calendar:{" "}
                        {settings.calendar_system ===
                        "ethiopian"
                          ? "Ethiopian"
                          : "Gregorian"}{" "}
                        · Academic Year:{" "}
                        {settings.academic_year}{" "}
                        · Term:{" "}
                        {settings.current_term}
                      </p>
                    </div>

                  </div>
                </div>
              </section>
            )}

            {/* =================================================
                DOCUMENTS
            ================================================= */}

            {activeTab === "documents" && (
              <section className="space-y-7">

                <SectionHeader
                  icon={FileText}
                  title="Documents & ID Card Design"
                  description="Dooro midabka school-ka. System-ku si automatic ah ayuu u sameynayaa shades-ka kale si ID Card-ku u ahaado professional."
                />

                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_520px] gap-7 items-start">

                  {/* =================================================
                      LEFT DESIGN PANEL
                  ================================================= */}

                  <div className="space-y-6">

                    {/* COLOR PRESETS */}

                    <div
                      className={`rounded-2xl border p-5 ${
                        darkMode
                          ? "border-slate-800 bg-slate-950/40"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >

                      <div className="flex items-start justify-between gap-4 mb-5">

                        <div>
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-blue-500" />

                            <h3 className="font-black text-lg">
                              ID Card Color Presets
                            </h3>
                          </div>

                          <p
                            className={`text-sm mt-1 ${mutedClass}`}
                          >
                            Hal midab dooro. Colors-ka kale system-ku si automatic ah ayuu u sameynayaa.
                          </p>
                        </div>

                        <button
                          onClick={
                            resetIdCardColors
                          }
                          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-black transition ${
                            darkMode
                              ? "border-slate-700 hover:bg-slate-800"
                              : "border-slate-300 hover:bg-white"
                          }`}
                        >
                          <RotateCcw className="w-4 h-4" />

                          {labels.reset}
                        </button>

                      </div>

                      {/* PRESETS */}

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

                        {COLOR_PRESETS.map(
                          (preset) => {
                            const active =
                              currentPrimary.toUpperCase() ===
                              preset.color.toUpperCase();

                            return (
                              <button
                                key={
                                  preset.id
                                }
                                type="button"
                                onClick={() =>
                                  applyColorPreset(
                                    preset
                                  )
                                }
                                className={`group relative rounded-2xl border p-3 text-left transition-all ${
                                  active
                                    ? "border-blue-500 ring-2 ring-blue-500/20"
                                    : darkMode
                                    ? "border-slate-800 hover:border-slate-600"
                                    : "border-slate-200 hover:border-slate-300"
                                }`}
                              >

                                <div
                                  className="h-12 rounded-xl shadow-inner"
                                  style={{
                                    background:
                                      preset.color,
                                  }}
                                />

                                <div className="mt-2 flex items-center justify-between">

                                  <div>
                                    <p className="text-sm font-black">
                                      {
                                        preset.name
                                      }
                                    </p>

                                    <p className="text-[10px] opacity-50 font-mono">
                                      {
                                        preset.color
                                      }
                                    </p>
                                  </div>

                                  {active && (
                                    <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center">
                                      <Check className="w-4 h-4" />
                                    </div>
                                  )}

                                </div>
                              </button>
                            );
                          }
                        )}

                      </div>

                      {/* CUSTOM COLOR */}

                      <div className="mt-5">

                        <button
                          type="button"
                          onClick={() =>
                            setShowCustomColor(
                              (prev) => !prev
                            )
                          }
                          className={`w-full flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-black transition ${
                            darkMode
                              ? "border-slate-800 hover:bg-slate-900"
                              : "border-slate-200 hover:bg-white"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Palette className="w-4 h-4 text-blue-500" />
                            Custom school color
                          </span>

                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              showCustomColor
                                ? "rotate-180"
                                : ""
                            }`}
                          />
                        </button>

                        {showCustomColor && (
                          <div
                            className={`mt-3 rounded-xl border p-4 ${
                              darkMode
                                ? "border-slate-800 bg-slate-900"
                                : "border-slate-200 bg-white"
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row gap-3">

                              <input
                                type="color"
                                value={
                                  isValidHex(
                                    customColor
                                  )
                                    ? customColor
                                    : "#2563EB"
                                }
                                onChange={(e) =>
                                  setCustomColor(
                                    e.target.value.toUpperCase()
                                  )
                                }
                                className="w-14 h-11 rounded-xl border border-slate-300 p-1 bg-transparent cursor-pointer"
                              />

                              <input
                                value={
                                  customColor
                                }
                                onChange={(e) =>
                                  setCustomColor(
                                    e.target.value.toUpperCase()
                                  )
                                }
                                placeholder="#2563EB"
                                className={`h-11 flex-1 rounded-xl border px-3 text-sm font-bold font-mono outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                              />

                              <button
                                type="button"
                                onClick={
                                  applyCustomColor
                                }
                                className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm"
                              >
                                Apply
                              </button>

                            </div>

                            <p
                              className={`text-xs mt-3 ${mutedClass}`}
                            >
                              Tusaale:{" "}
                              <span className="font-mono">
                                #123456
                              </span>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* BACKGROUND */}

                    <div
                      className={`rounded-2xl border p-5 ${
                        darkMode
                          ? "border-slate-800 bg-slate-950/40"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >

                      <div className="mb-4">
                        <h3 className="font-black text-lg">
                          ID Card Background
                        </h3>

                        <p
                          className={`text-sm mt-1 ${mutedClass}`}
                        >
                          White ayaa default ah. Haddii aad rabto waxaad dooran kartaa background kale.
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-3">

                        {BACKGROUND_PRESETS.map(
                          (background) => {
                            const active =
                              currentBackground.toUpperCase() ===
                              background.color.toUpperCase();

                            return (
                              <button
                                key={
                                  background.id
                                }
                                type="button"
                                onClick={() =>
                                  applyBackgroundColor(
                                    background.color
                                  )
                                }
                                className={`relative rounded-2xl border p-3 transition ${
                                  active
                                    ? "border-blue-500 ring-2 ring-blue-500/20"
                                    : darkMode
                                    ? "border-slate-800"
                                    : "border-slate-200"
                                }`}
                              >

                                <div
                                  className="h-12 rounded-xl border shadow-sm"
                                  style={{
                                    background:
                                      background.color,
                                  }}
                                />

                                <p className="mt-2 text-sm font-black">
                                  {
                                    background.name
                                  }
                                </p>

                                {active && (
                                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center">
                                    <Check className="w-4 h-4" />
                                  </div>
                                )}

                              </button>
                            );
                          }
                        )}

                      </div>
                    </div>

                    {/* CURRENT DESIGN INFO */}

                    <div
                      className={`rounded-2xl border p-5 ${
                        darkMode
                          ? "border-slate-800 bg-slate-950/40"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >

                      <div className="flex items-center gap-3 mb-5">
                        <div
                          className="w-12 h-12 rounded-2xl border shadow-sm"
                          style={{
                            background:
                              currentPrimary,
                          }}
                        />

                        <div>
                          <h3 className="font-black">
                            Current Design
                          </h3>

                          <p
                            className={`text-xs mt-1 ${mutedClass}`}
                          >
                            Primary + Background
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                        <div
                          className={`rounded-xl border p-4 ${
                            darkMode
                              ? "border-slate-800 bg-slate-900"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <p className="text-[10px] uppercase font-black opacity-50">
                            Primary
                          </p>

                          <div className="flex items-center gap-2 mt-2">
                            <div
                              className="w-7 h-7 rounded-lg border"
                              style={{
                                background:
                                  currentPrimary,
                              }}
                            />

                            <span className="font-mono text-sm font-bold">
                              {
                                currentPrimary
                              }
                            </span>
                          </div>
                        </div>

                        <div
                          className={`rounded-xl border p-4 ${
                            darkMode
                              ? "border-slate-800 bg-slate-900"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <p className="text-[10px] uppercase font-black opacity-50">
                            Background
                          </p>

                          <div className="flex items-center gap-2 mt-2">
                            <div
                              className="w-7 h-7 rounded-lg border"
                              style={{
                                background:
                                  currentBackground,
                              }}
                            />

                            <span className="font-mono text-sm font-bold">
                              {
                                currentBackground
                              }
                            </span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* OTHER DOCUMENT SETTINGS */}

                    <div
                      className={`rounded-2xl border p-5 ${
                        darkMode
                          ? "border-slate-800 bg-slate-950/40"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    >

                      <h3 className="font-black text-lg">
                        Other Document Settings
                      </h3>

                      <p
                        className={`text-sm mt-1 mb-5 ${mutedClass}`}
                      >
                        Kuwani waxay saameynayaan dukumentiyada kale ee school-ka.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                        {[
                          [
                            "showSchoolLogo",
                            "Show school logo",
                          ],
                          [
                            "showWebsite",
                            "Show website",
                          ],
                          [
                            "showSchoolEmail",
                            "Show school email",
                          ],
                          [
                            "showSchoolPhone",
                            "Show school phone",
                          ],
                          [
                            "showSchoolAddress",
                            "Show school address",
                          ],
                        ].map(
                          ([key, label]) => (
                            <ToggleCard
                              key={key}
                              title={label}
                              description="Document header/footer option."
                              checked={Boolean(
                                settings
                                  .document_settings?.[
                                  key
                                ]
                              )}
                              onChange={(
                                checked
                              ) =>
                                updateSettings(
                                  "document_settings",
                                  {
                                    ...settings.document_settings,
                                    [key]:
                                      checked,
                                  }
                                )
                              }
                              darkMode={
                                darkMode
                              }
                            />
                          )
                        )}

                      </div>
                    </div>
                  </div>

                  {/* =================================================
                      PREVIEW
                  ================================================= */}

                  <div
                    className={`rounded-2xl border p-4 xl:sticky xl:top-5 ${
                      darkMode
                        ? "border-slate-800 bg-slate-950/60"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >

                    <div className="flex items-center justify-between mb-4">

                      <div>
                        <h3 className="font-black">
                          ID Card Preview
                        </h3>

                        <p
                          className={`text-xs mt-1 ${mutedClass}`}
                        >
                          430 × 705px design
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          setPreviewOpen(
                            true
                          )
                        }
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-black"
                      >
                        <Eye className="w-4 h-4" />
                        Full preview
                      </button>

                    </div>

                    <div
                      className="overflow-auto rounded-2xl p-3 flex justify-center"
                      style={{
                        background: darkMode
                          ? "#111827"
                          : "#E2E8F0",
                      }}
                    >
                      <div
                        style={{
                          transform:
                            "scale(.62)",
                          transformOrigin:
                            "top center",
                          width: 430,
                          height: 437,
                        }}
                      >
                        <StudentIdCard
                          student={
                            previewStudent
                          }
                          school={
                            previewSchool
                          }
                          branch={
                            previewBranch
                          }
                          classInfo={
                            previewClass
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* =================================================
                APPEARANCE
            ================================================= */}

            {activeTab === "appearance" && (
              <section className="space-y-6">

                <SectionHeader
                  icon={Palette}
                  title="Appearance"
                  description="App theme iyo interface-ka waxaa maamula AppContext."
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <div
                    className={`rounded-2xl border p-5 ${
                      darkMode
                        ? "border-slate-800 bg-slate-950/40"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">

                      <Monitor className="w-5 h-5 text-blue-500" />

                      <div>
                        <p className="font-black">
                          Application Theme
                        </p>

                        <p
                          className={`text-sm mt-1 ${mutedClass}`}
                        >
                          Theme-kan wuxuu ka yimaadaa AppContext.
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">

                      <div
                        className={`rounded-xl border p-4 ${
                          !darkMode
                            ? "border-blue-500 ring-2 ring-blue-500/10"
                            : "border-slate-700"
                        }`}
                      >
                        <div className="h-16 rounded-lg bg-white border border-slate-200 mb-3" />
                        <p className="text-sm font-black">
                          Light
                        </p>
                      </div>

                      <div
                        className={`rounded-xl border p-4 ${
                          darkMode
                            ? "border-blue-500 ring-2 ring-blue-500/10"
                            : "border-slate-200"
                        }`}
                      >
                        <div className="h-16 rounded-lg bg-slate-950 border border-slate-800 mb-3" />
                        <p className="text-sm font-black">
                          Dark
                        </p>
                      </div>

                    </div>
                  </div>

                  <div
                    className={`rounded-2xl border p-5 ${
                      darkMode
                        ? "border-slate-800 bg-slate-950/40"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <h3 className="font-black">
                      ID Card Brand Colors
                    </h3>

                    <p
                      className={`text-sm mt-1 ${mutedClass}`}
                    >
                      Primary iyo background-ka ayaa ah labada color ee user-ku maamulo.
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">

                      <div
                        className="rounded-2xl h-20 flex items-end p-3 text-white font-black shadow-sm"
                        style={{
                          background:
                            currentPrimary,
                        }}
                      >
                        Primary
                      </div>

                      <div
                        className="rounded-2xl h-20 flex items-end p-3 text-slate-800 font-black border"
                        style={{
                          background:
                            currentBackground,
                        }}
                      >
                        Background
                      </div>

                    </div>
                  </div>

                </div>
              </section>
            )}

            {/* =================================================
                SYSTEM
            ================================================= */}

            {activeTab === "system" && (
              <section className="space-y-6">

                <SectionHeader
                  icon={SettingsIcon}
                  title="System"
                  description="System metadata iyo connectivity status."
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                  <InfoBox
                    label="School ID"
                    value={
                      schoolId || "—"
                    }
                    darkMode={darkMode}
                  />

                  <InfoBox
                    label="Role"
                    value={
                      (currentUser as any)
                        ?.role || "—"
                    }
                    darkMode={darkMode}
                  />

                  <InfoBox
                    label="Currency"
                    value={
                      profile.currency ||
                      "ETB"
                    }
                    darkMode={darkMode}
                  />

                </div>

                <div
                  className={`rounded-2xl border p-5 ${
                    darkMode
                      ? "border-slate-800 bg-slate-950/40"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex items-start gap-3">

                    {isOnline ? (
                      <Wifi className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <WifiOff className="w-5 h-5 text-amber-500" />
                    )}

                    <div>
                      <p className="font-black">
                        {isOnline
                          ? "Online mode"
                          : "Offline mode"}
                      </p>

                      <p
                        className={`text-sm mt-1 ${mutedClass}`}
                      >
                        {isOnline
                          ? "Settings waxay si toos ah ula xiriirayaan Supabase."
                          : labels.offline}
                      </p>
                    </div>

                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================
          FULL PREVIEW MODAL
      ===================================================== */}

      {previewOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">

          <div
            className={`w-full max-w-5xl max-h-[95vh] rounded-3xl border overflow-hidden ${
              darkMode
                ? "bg-slate-900 border-slate-800"
                : "bg-white border-slate-200"
            }`}
          >

            <div
              className={`px-5 py-4 border-b flex items-center justify-between ${
                darkMode
                  ? "border-slate-800"
                  : "border-slate-200"
              }`}
            >
              <div>
                <h3 className="font-black text-lg">
                  Student ID Card — Live Preview
                </h3>

                <p
                  className={`text-xs mt-1 ${mutedClass}`}
                >
                  Preview-ga wuxuu isticmaalayaa isla StudentIdCard component-ka production-ka.
                </p>
              </div>

              <button
                onClick={() =>
                  setPreviewOpen(false)
                }
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  darkMode
                    ? "hover:bg-slate-800"
                    : "hover:bg-slate-100"
                }`}
              >
                ×
              </button>
            </div>

            <div className="p-5 overflow-auto max-h-[calc(95vh-80px)]">

              <div className="flex justify-center min-w-[470px] py-8">

                <StudentIdCard
                  student={
                    previewStudent
                  }
                  school={
                    previewSchool
                  }
                  branch={
                    previewBranch
                  }
                  classInfo={
                    previewClass
                  }
                />

              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">

      <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-500 flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </div>

      <div>
        <h2 className="text-lg font-black">
          {title}
        </h2>

        <p className="text-sm opacity-60 mt-1">
          {description}
        </p>
      </div>

    </div>
  );
}

/* =========================================================
   FIELD
========================================================= */

function Field({
  label,
  value,
  onChange,
  inputClass,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (
    value: string
  ) => void;
  inputClass: string;
  type?: string;
}) {
  return (
    <div>

      <label className="text-xs font-black uppercase tracking-wide opacity-70">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) =>
          onChange(e.target.value)
        }
        className={`mt-2 w-full h-11 rounded-xl border px-3 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
      />

    </div>
  );
}

/* =========================================================
   SELECT FIELD
========================================================= */

function SelectField({
  label,
  value,
  onChange,
  inputClass,
  options,
}: {
  label: string;
  value: string;
  onChange: (
    value: string
  ) => void;
  inputClass: string;
  options: Array<{
    value: string;
    label: string;
  }>;
}) {
  return (
    <div className="relative">

      <label className="text-xs font-black uppercase tracking-wide opacity-70">
        {label}
      </label>

      <select
        value={value}
        onChange={(e) =>
          onChange(e.target.value)
        }
        className={`mt-2 appearance-none w-full h-11 rounded-xl border px-3 pr-10 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
      >
        {options.map(
          (option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          )
        )}
      </select>

      <ChevronDown className="absolute right-3 bottom-3 w-4 h-4 opacity-50 pointer-events-none" />

    </div>
  );
}

/* =========================================================
   TOGGLE CARD
========================================================= */

function ToggleCard({
  title,
  description,
  checked,
  onChange,
  darkMode,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (
    checked: boolean
  ) => void;
  darkMode: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 flex items-center justify-between gap-4 ${
        darkMode
          ? "border-slate-800 bg-slate-950/40"
          : "border-slate-200 bg-slate-50"
      }`}
    >

      <div>
        <p className="font-black text-sm">
          {title}
        </p>

        <p className="text-xs opacity-60 mt-1">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() =>
          onChange(!checked)
        }
        aria-pressed={checked}
        className={`relative w-11 h-6 rounded-full transition ${
          checked
            ? "bg-blue-600"
            : "bg-slate-400"
        }`}
      >
        <span
          className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${
            checked
              ? "left-6"
              : "left-1"
          }`}
        />
      </button>

    </div>
  );
}

/* =========================================================
   INFO BOX
========================================================= */

function InfoBox({
  label,
  value,
  darkMode,
}: {
  label: string;
  value: string;
  darkMode: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        darkMode
          ? "border-slate-800 bg-slate-950/40"
          : "border-slate-200 bg-slate-50"
      }`}
    >
      <p className="text-xs uppercase font-black opacity-60">
        {label}
      </p>

      <p className="mt-2 text-sm font-bold break-all">
        {value}
      </p>
    </div>
  );
}

export default Settings;

