import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Save,
  RotateCcw,
  Upload,
  Trash2,
  Eye,
  X,
  EyeOff,
  ShieldCheck,
  Palette,
  School,
  Globe2,
  GraduationCap,
  FileText,
  Monitor,
  Settings as SettingsIcon,
  CheckCircle2,
  Copy,
  Image as ImageIcon,
  Loader2,
  Wifi,
  WifiOff,
  ChevronDown,
  Check,
  Sparkles,
} from "lucide-react";
import { createPortal } from "react-dom";

import { useApp } from "../contexts/appContext";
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
   DEFAULT COLORS & PRESETS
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

const COLOR_PRESETS: ColorPreset[] = [
  { id: "blue", name: "Blue", color: "#2563EB" },
  { id: "indigo", name: "Indigo", color: "#4F46E5" },
  { id: "emerald", name: "Emerald", color: "#059669" },
  { id: "teal", name: "Teal", color: "#0D9488" },
  { id: "purple", name: "Purple", color: "#7C3AED" },
  { id: "orange", name: "Orange", color: "#EA580C" },
  { id: "rose", name: "Rose", color: "#E11D48" },
  { id: "red", name: "Red", color: "#DC2626" },
];

const BACKGROUND_PRESETS = [
  { id: "white", name: "White", color: "#FFFFFF" },
  { id: "soft", name: "Soft", color: "#F8FAFC" },
  { id: "cream", name: "Cream", color: "#FFFCF5" },
];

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

const isValidHex = (value: string) => /^#[0-9A-Fa-f]{6}$/.test(value);

const hexToRgb = (hex: string) => {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return { r: 37, g: 99, b: 235 };
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
};

const rgbToHex = (r: number, g: number, b: number) => {
  const clamp = (value: number) => Math.max(0, Math.min(255, Math.round(value)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
};

const mixColors = (color1: string, color2: string, amount: number) => {
  const a = hexToRgb(color1);
  const b = hexToRgb(color2);
  return rgbToHex(
    a.r + (b.r - a.r) * amount,
    a.g + (b.g - a.g) * amount,
    a.b + (b.b - a.b) * amount
  );
};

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
    primaryDarkColor: mixColors(safePrimary, "#000000", 0.38),
    primaryLightColor: mixColors(safePrimary, "#FFFFFF", 0.25),
    accentColor: safePrimary,
    borderColor: mixColors(safePrimary, "#FFFFFF", 0.78),
    fontColor: mixColors(safePrimary, "#000000", 0.58),
    mutedColor: "#64748B",
    footerColor: mixColors(safePrimary, "#000000", 0.68),
    backgroundColor: safeBackground,
  };
};

/* =========================================================
   NORMALIZERS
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

const normalizeSettings = (settings: any, schoolId: string): SchoolSettings => {
  const savedColors = {
    ...DEFAULT_ID_CARD_COLORS,
    ...(settings?.id_card_settings || {}),
  };
  const primaryColor = isValidHex(savedColors.primaryColor)
    ? savedColors.primaryColor
    : DEFAULT_ID_CARD_COLORS.primaryColor;
  const backgroundColor = isValidHex(savedColors.backgroundColor)
    ? savedColors.backgroundColor
    : DEFAULT_ID_CARD_COLORS.backgroundColor;

  return {
    id: settings?.id || "",
    school_id: settings?.school_id || schoolId,
    logo_url: settings?.logo_url || "",
    favicon_url: settings?.favicon_url || "",
    calendar_system: settings?.calendar_system === "gregorian" ? "gregorian" : "ethiopian",
    academic_year: settings?.academic_year || "2019",
    current_term: settings?.current_term || "1",
    id_card_settings: generateIdCardColors(primaryColor, backgroundColor),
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
      sidebar: {
        showSchoolLogo: false,
        showSchoolName: false,
        ...(settings?.settings?.sidebar || {}),
      },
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

  const [activeTab, setActiveTab] = useState<TabKey>("profile");
  const [showSchoolId, setShowSchoolId] = useState(false);
  const [profile, setProfile] = useState<SchoolProfile | null>(null);
  const [settings, setSettings] = useState<SchoolSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [customColor, setCustomColor] = useState("#2563EB");
  const [showCustomColor, setShowCustomColor] = useState(false);

  const currentLanguage = language === "en" || language === "am" ? language : "so";

  const labels = useMemo(() => {
    if (currentLanguage === "en") {
      return {
        settings: "Settings",
        subtitle: "Manage your school profile, documents, branding and system preferences.",
        save: "Save changes",
        reset: "Reset design",
        preview: "Live preview",
        saved: "Settings saved successfully.",
        offline: "Changes are saved locally and will sync when you are online.",
        sidebarLogo: "Show school logo in sidebar",
        sidebarLogoDescription: "ON: show your uploaded school logo. OFF: use the built-in MaamulX logo.",
        sidebarName: "Show school name in sidebar",
        sidebarNameDescription: "ON: show the school name above MaamulX School ERP. OFF: show MaamulX above MaamulX School ERP.",
      };
    }
    if (currentLanguage === "am") {
      return {
        settings: "ቅንብሮች",
        subtitle: "የትምህርት ቤት መገለጫ፣ ሰነዶች እና የስርዓት ቅንብሮችን ያስተዳድሩ።",
        save: "ለውጦችን አስቀምጥ",
        reset: "ንድፉን መልስ",
        preview: "ቅድመ እይታ",
        saved: "ቅንብሮች በተሳካ ሁኔታ ተቀምጠዋል።",
        offline: "ለውጦቹ በአካባቢው ተቀምጠዋል።",
        sidebarLogo: "የትምህርት ቤቱን አርማ በጎን ምናሌ አሳይ",
        sidebarLogoDescription: "ON: የትምህርት ቤቱን የተጫነ አርማ አሳይ። OFF: የMaamulX ነባሪ አርማን ተጠቀም።",
        sidebarName: "የትምህርት ቤቱን ስም በጎን ምናሌ አሳይ",
        sidebarNameDescription: "ON: የትምህርት ቤቱን ስም አሳይ። OFF: MaamulX አሳይ።",
      };
    }
    return {
      settings: "Settings",
      subtitle: "Maamul xogta dugsiga, dukumentiyada, muuqaalka iyo system-ka.",
      save: "Kaydi isbeddellada",
      reset: "Dib u celi design-ka",
      preview: "Eeg preview",
      saved: "Settings-ka si guul leh ayaa loo kaydiyay.",
      offline: "Isbeddellada gudaha ayaa la kaydiyay; marka internet-ku soo laabto way sync-garayn doonaan.",
      sidebarLogo: "Muuji logo-ga school-ka gudaha Sidebar-ka",
      sidebarLogoDescription: "ON: muuji logo-ga school-ka ee aad upload-gareysay. OFF: isticmaal logo-ga MaamulX ee code-ka ku jira.",
      sidebarName: "Muuji magaca school-ka gudaha Sidebar-ka",
      sidebarNameDescription: "ON: muuji magaca school-ka korka MaamulX School ERP. OFF: muuji MaamulX korka MaamulX School ERP.",
    };
  }, [currentLanguage]);

  const schoolId = currentUser?.schoolId || (currentUser as any)?.school_id || "";

  const loadSettings = async () => {
    if (!schoolId) {
      setLoading(false);
      showError("Account-kaaga school_id kuma xirna.", "Settings");
      return;
    }

    setLoading(true);
    try {
      if (isOnline) {
        const [schoolResult, settingsResult] = await Promise.all([
          supabase.from("schools").select("*").eq("id", schoolId).single(),
          supabase.from("school_settings").select("*").eq("school_id", schoolId).maybeSingle(),
        ]);
        if (schoolResult.error) throw schoolResult.error;
        if (settingsResult.error) throw settingsResult.error;

        const normalizedProfile = normalizeProfile(schoolResult.data);
        const normalizedSettings = normalizeSettings(
          settingsResult.data || { school_id: schoolId },
          schoolId
        );

        setProfile(normalizedProfile);
        setSettings(normalizedSettings);
        setCustomColor(normalizedSettings.id_card_settings.primaryColor);

        await saveSchoolProfileOffline(normalizedProfile);
        await saveSchoolSettingsOffline(normalizedSettings);
      } else {
        const [offlineProfile, offlineSettings] = await Promise.all([
          getOfflineSchoolProfile(schoolId),
          getOfflineSchoolSettings(schoolId),
        ]);
        if (!offlineProfile) {
          const authCache = await getAuthCacheOffline();
          const cachedSchoolId = (authCache?.user as any)?.schoolId || (authCache?.user as any)?.school_id;
          if (cachedSchoolId && cachedSchoolId !== schoolId) {
            throw new Error("Cached school profile does not match the current school.");
          }
        }
        const normalizedProfile = normalizeProfile(offlineProfile || {});
        const normalizedSettings = normalizeSettings(offlineSettings || {}, schoolId);
        setProfile(normalizedProfile);
        setSettings(normalizedSettings);
        setCustomColor(normalizedSettings.id_card_settings.primaryColor);
      }
    } catch (error: any) {
      console.error("Settings load error:", error);
      try {
        const [offlineProfile, offlineSettings] = await Promise.all([
          getOfflineSchoolProfile(schoolId),
          getOfflineSchoolSettings(schoolId),
        ]);
        if (offlineProfile || offlineSettings) {
          const normalizedProfile = normalizeProfile(offlineProfile || {});
          const normalizedSettings = normalizeSettings(offlineSettings || {}, schoolId);
          setProfile(normalizedProfile);
          setSettings(normalizedSettings);
          setCustomColor(normalizedSettings.id_card_settings.primaryColor);
          showWarning(labels.offline, "Offline mode");
          return;
        }
      } catch (offlineError) {
        console.error("Offline settings fallback error:", offlineError);
      }
      showError(error?.message || "Settings lama soo gelin karin.", "Settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, isOnline]);

  const updateProfile = (field: keyof SchoolProfile, value: string) => {
    setProfile((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const updateSettings = (field: keyof SchoolSettings, value: any) => {
    setSettings((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const applyIdCardColors = (primaryColor: string, backgroundColor?: string) => {
    if (!settings) return;
    const currentBackground = backgroundColor || settings.id_card_settings.backgroundColor || "#FFFFFF";
    const colors = generateIdCardColors(primaryColor, currentBackground);
    setSettings((prev) => (prev ? { ...prev, id_card_settings: colors } : prev));
    setCustomColor(primaryColor);
  };

  const applyColorPreset = (preset: ColorPreset) => {
    applyIdCardColors(preset.color, settings?.id_card_settings.backgroundColor || "#FFFFFF");
    setShowCustomColor(false);
  };

  const applyCustomColor = () => {
    if (!isValidHex(customColor)) {
      showError("Fadlan geli HEX color sax ah sida #2563EB.", "ID Card");
      return;
    }
    applyIdCardColors(
      customColor.toUpperCase(),
      settings?.id_card_settings.backgroundColor || "#FFFFFF"
    );
  };

  const applyBackgroundColor = (backgroundColor: string) => {
    if (!settings) return;
    const primary = settings.id_card_settings.primaryColor;
    const colors = generateIdCardColors(primary, backgroundColor);
    setSettings((prev) => (prev ? { ...prev, id_card_settings: colors } : prev));
  };

  const resetIdCardColors = () => {
    const colors = generateIdCardColors(
      DEFAULT_ID_CARD_COLORS.primaryColor,
      DEFAULT_ID_CARD_COLORS.backgroundColor
    );
    setSettings((prev) => (prev ? { ...prev, id_card_settings: colors } : prev));
    setCustomColor(DEFAULT_ID_CARD_COLORS.primaryColor);
    setShowCustomColor(false);
  };

  const uploadLogo = async (file: File) => {
    if (!profile || !settings) return;
    if (!file.type.startsWith("image/")) {
      showError("Fadlan dooro image file sax ah.", "Logo");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showError("Logo-gu waa inuu ka yaraadaa 2MB.", "Logo");
      return;
    }
    if (!isOnline) {
      showWarning("Logo upload-ku wuxuu u baahan yahay internet. Xogta kale offline waad kaydin kartaa.", "Offline");
      return;
    }

    setUploading(true);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${schoolId}/logo-${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("school-assets")
        .upload(path, file, { upsert: true, contentType: file.type, cacheControl: "3600" });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("school-assets").getPublicUrl(path);
      const publicUrl = data.publicUrl;
      setProfile((prev) => (prev ? { ...prev, logo_url: publicUrl } : prev));
      setSettings((prev) => (prev ? { ...prev, logo_url: publicUrl } : prev));
      showSuccess("Logo-ga waa la upload-gareeyay. Riix Save si loo kaydiyo.", "Logo");
    } catch (error: any) {
      console.error("Logo upload error:", error);
      showError(error?.message || "Logo-ga lama upload-gareyn.", "Logo");
    } finally {
      setUploading(false);
    }
  };

  const deleteLogo = async () => {
    if (!profile || !settings) return;
    if (!profile.logo_url && !settings.logo_url) {
      showWarning("School logo ma jiro.", "Logo");
      return;
    }
    if (!isOnline) {
      showWarning("Logo delete-ku wuxuu u baahan yahay internet.", "Offline");
      return;
    }
    if (!window.confirm("Ma hubtaa inaad tirtirayso logo-ga school-ka?")) return;

    setUploading(true);
    try {
      const currentUrl = profile.logo_url || settings.logo_url || "";
      const marker = "/storage/v1/object/public/school-assets/";
      const markerIndex = currentUrl.indexOf(marker);

      // Delete the actual object only when it belongs to this Supabase bucket.
      if (markerIndex !== -1) {
        const encodedPath = currentUrl.slice(markerIndex + marker.length).split("?")[0];
        const storagePath = decodeURIComponent(encodedPath);
        if (storagePath && storagePath.startsWith(`${schoolId}/`)) {
          const { error } = await supabase.storage
            .from("school-assets")
            .remove([storagePath]);
          if (error) throw error;
        }
      }

      setProfile((prev) => prev ? { ...prev, logo_url: "" } : prev);
      setSettings((prev) => prev ? { ...prev, logo_url: "" } : prev);
      window.dispatchEvent(new CustomEvent("school-sidebar-branding-updated", {
        detail: {
          showSchoolLogo: settings.settings?.sidebar?.showSchoolLogo === true,
          logoUrl: "",
          schoolName: profile.school_name || "",
          showSchoolName: settings.settings?.sidebar?.showSchoolName === true,
        },
      }));
      showSuccess("Logo-ga waa la tirtiray. Riix Save si isbeddelka database-ka loo kaydiyo.", "Logo");
    } catch (error: any) {
      console.error("Logo delete error:", error);
      showError(error?.message || "Logo-ga lama tirtiri karin.", "Logo");
    } finally {
      setUploading(false);
    }
  };

  const saveAll = async () => {
    if (!profile || !settings) return;
    if (!schoolId) {
      showError("School ID lama helin.", "Settings");
      return;
    }

    const colors = settings.id_card_settings;
    const editableColors = [
      ["primaryColor", colors.primaryColor],
      ["backgroundColor", colors.backgroundColor],
    ];
    const invalidColor = editableColors.find(([, value]) => !isValidHex(value as string));
    if (invalidColor) {
      showError(`${invalidColor[0]} waa inuu noqdaa HEX color sida #2563EB.`, "ID Card");
      return;
    }

    setSaving(true);
    setIsSyncing(true);
    try {
      const timestamp = new Date().toISOString();
      const schoolPayload = {
        school_name: profile.school_name.trim(),
        school_code: profile.school_code.trim() || null,
        principal_name: profile.principal_name.trim() || null,
        email: profile.email.trim() || null,
        phone: profile.phone.trim() || null,
        logo_url: profile.logo_url.trim() || null,
        website: profile.website.trim() || null,
        address: profile.address.trim() || null,
        city: profile.city.trim() || null,
        country: profile.country.trim() || "Ethiopia",
        academic_year: profile.academic_year.trim() || "2019",
        timezone: profile.timezone.trim() || "Africa/Addis_Ababa",
        currency: profile.currency.trim() || "ETB",
        school_type: profile.school_type.trim() || null,
        updated_at: timestamp,
      };

      const settingsPayload = {
        school_id: schoolId,
        logo_url: settings.logo_url || profile.logo_url || null,
        favicon_url: settings.favicon_url || null,
        calendar_system: settings.calendar_system,
        academic_year: settings.academic_year || profile.academic_year || "2019",
        current_term: settings.current_term || "1",
        id_card_settings: settings.id_card_settings,
        exam_ticket_settings: settings.exam_ticket_settings,
        grade_report_settings: settings.grade_report_settings,
        document_settings: settings.document_settings,
        settings: settings.settings,
        updated_at: timestamp,
      };

      if (isOnline) {
        const schoolUpdate = await supabase.from("schools").update(schoolPayload).eq("id", schoolId);
        if (schoolUpdate.error) throw schoolUpdate.error;

        const settingsUpsert = await supabase
          .from("school_settings")
          .upsert({ ...(settings.id ? { id: settings.id } : {}), ...settingsPayload }, { onConflict: "school_id" })
          .select()
          .single();
        if (settingsUpsert.error) throw settingsUpsert.error;

        const savedSettings = normalizeSettings(settingsUpsert.data, schoolId);
        const savedProfile = normalizeProfile({ ...profile, ...schoolPayload });
        setProfile(savedProfile);
        setSettings(savedSettings);
        setCustomColor(savedSettings.id_card_settings.primaryColor);
        await saveSchoolProfileOffline(savedProfile);
        await saveSchoolSettingsOffline(savedSettings);
        window.dispatchEvent(new CustomEvent("school-sidebar-branding-updated", {
          detail: {
            showSchoolLogo: savedSettings.settings?.sidebar?.showSchoolLogo === true,
            showSchoolName: savedSettings.settings?.sidebar?.showSchoolName === true,
            logoUrl: savedSettings.logo_url || savedProfile.logo_url || "",
            schoolName: savedProfile.school_name || "",
          },
        }));
        setLastSyncedAt(new Date());
        showSuccess(labels.saved, "Settings");
      } else {
        if (!profile.id) throw new Error("Offline school profile lama helin.");
        await updateSchoolProfileOffline(schoolId, schoolPayload);
        if (settings.id) {
          await updateSchoolSettingsOffline(settings.id, schoolId, settingsPayload);
        } else {
          await createSchoolSettingsOffline({ ...settingsPayload, id: crypto.randomUUID() });
        }
        const savedProfile = normalizeProfile({ ...profile, ...schoolPayload });
        const savedSettings = normalizeSettings({ ...settings, ...settingsPayload }, schoolId);
        setProfile(savedProfile);
        setSettings(savedSettings);
        setCustomColor(savedSettings.id_card_settings.primaryColor);
        window.dispatchEvent(new CustomEvent("school-sidebar-branding-updated", {
          detail: {
            showSchoolLogo: savedSettings.settings?.sidebar?.showSchoolLogo === true,
            showSchoolName: savedSettings.settings?.sidebar?.showSchoolName === true,
            logoUrl: savedSettings.logo_url || savedProfile.logo_url || "",
            schoolName: savedProfile.school_name || "",
          },
        }));
        setLastSyncedAt(new Date());
        showSuccess(labels.offline, "Offline");
      }
    } catch (error: any) {
      console.error("Settings save error:", error);
      showError(error?.message || "Settings lama kaydin.", "Settings");
    } finally {
      setSaving(false);
      setIsSyncing(false);
    }
  };

  const previewSchool = useMemo<StudentIdCardProps["school"]>(() => {
    const source = profile || ({} as SchoolProfile);
    return {
      id: source.id || schoolId || "preview-school",
      school_name: source.school_name || "MaamulX School",
      school_code: source.school_code || "SCHOOL-001",
      principal_name: source.principal_name || "School Principal",
      email: source.email || "school@example.com",
      phone: source.phone || "+251 900 000 000",
      logo_url: source.logo_url || settings?.logo_url || null,
      website: source.website || "www.maamulx.com",
      address: source.address || "Main Street",
      city: source.city || "Jigjiga",
      country: source.country || "Ethiopia",
      academic_year: settings?.academic_year || source.academic_year || "2019",
      timezone: source.timezone || "Africa/Addis_Ababa",
      currency: source.currency || "ETB",
      id_card_settings: settings?.id_card_settings || DEFAULT_ID_CARD_COLORS,
    };
  }, [profile, settings, schoolId]);

  const previewStudent = useMemo<NonNullable<StudentIdCardProps["student"]>>(
    () =>
      ({
        id: "preview-student-001",
        school_id: schoolId || "preview-school",
        branch_id: null,
        first_name: "Abdi",
        second_name: "Ahmed",
        last_name: "Mohamed",
        admission_number: "STD-0001",
        photo_url: null,
        gender: "Male",
        date_of_birth: "2012-05-18",
        admission_date: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as any),
    [schoolId]
  );

  const previewBranch = useMemo(
    () =>
      ({
        id: "preview-branch",
        school_id: schoolId || "preview-school",
        branch_name: "Main Campus",
        branch_code: "MAIN",
        status: "active",
        timezone: "Africa/Addis_Ababa",
        currency: "ETB",
      } as any),
    [schoolId]
  );

  const previewClass = useMemo(
    () =>
      ({
        id: "preview-class",
        school_id: schoolId || "preview-school",
        class_name: "Grade 8 - A",
        grade: "Grade 8",
        section: "A",
      } as any),
    [schoolId]
  );

  /* =======================================================
     LOADING & ERROR STATES
  ======================================================= */

 if (loading) {
    const bone = darkMode ? "bg-slate-800/80" : "bg-slate-200/75";
    const boneSoft = darkMode ? "bg-slate-800/50" : "bg-slate-200/50";
    const panel = darkMode
      ? "border-slate-800/90 bg-slate-900/60 backdrop-blur-xl"
      : "border-slate-200/90 bg-white/75 backdrop-blur-xl";

    return (
      <div
        aria-busy="true"
        className={`relative min-h-screen w-full min-w-0 overflow-x-clip px-2 py-1.5 font-sans transition-colors duration-300 sm:px-3 sm:py-2 lg:px-4 ${
          darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
        }`}
      >
        {/* Background Ambient Layers */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          {darkMode ? (
            <>
              <div
                className="absolute rounded-full blur-[24px] filter"
                style={{
                  bottom: "-720px",
                  left: "-150px",
                  width: "750px",
                  height: "750px",
                  background:
                    "radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)",
                }}
              />
              <div
                className="absolute right-[-100px] top-[20%] h-[400px] w-[400px] rounded-full opacity-40 blur-[40px] filter"
                style={{
                  background:
                    "radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)",
                }}
              />
            </>
          ) : (
            <>
              <div className="absolute -left-[100px] top-[15%] h-[260px] w-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px]" />
              <div className="absolute -right-[80px] top-[18%] h-[220px] w-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px]" />
            </>
          )}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(${
                darkMode ? "rgba(255, 255, 255, 0.07)" : "rgba(15, 23, 42, 0.035)"
              } 1.4px, transparent 1.4px)`,
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        <main
          className={`relative z-10 mx-auto w-full min-w-0 max-w-none overflow-hidden rounded-2xl border p-2.5 shadow-sm sm:rounded-3xl sm:p-3.5 lg:p-4 ${
            darkMode
              ? "border-blue-500/30 bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120]"
              : "border-blue-200 bg-blue-10"
          }`}
        >
          <div className="animate-pulse space-y-3">
            {/* Header */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border px-3 py-2.5 sm:px-4 sm:py-3 ${
                darkMode
                  ? "border-slate-800/90 bg-slate-900/55"
                  : "border-blue-100/90 bg-white/70"
              }`}
            >
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className={`h-9 w-9 shrink-0 rounded-xl sm:h-10 sm:w-10 ${bone}`} />
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className={`h-5 w-24 rounded-lg sm:h-6 sm:w-28 ${bone}`} />
                    <div className={`hidden h-4 w-20 rounded-full sm:block ${boneSoft}`} />
                  </div>
                  <div className={`h-3 w-52 rounded sm:w-72 ${boneSoft}`} />
                </div>
              </div>
              <div className="flex w-full items-center justify-end gap-1.5 sm:w-auto sm:gap-2">
                <div className={`h-8 w-20 rounded-xl ${boneSoft}`} />
                <div className={`h-8 w-24 rounded-xl ${boneSoft}`} />
                <div className={`h-9 w-32 rounded-xl ${bone}`} />
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto px-0.5 py-0.5">
              {TABS.map((tab) => (
                <div
                  key={tab.id}
                  className={`flex h-9 shrink-0 items-center gap-2 rounded-xl border px-3.5 ${
                    darkMode
                      ? "border-slate-800/80 bg-[#0B1120]/45"
                      : "border-slate-200/80 bg-[#F8FAFC]/55"
                  }`}
                >
                  <div className={`h-4 w-4 rounded ${bone}`} />
                  <div className={`h-3.5 w-16 rounded ${boneSoft}`} />
                </div>
              ))}
            </div>

            {/* Profile Body */}
            <section className="space-y-5 pt-0.5">
              <div className="flex items-start gap-3">
                <div className={`h-10 w-10 shrink-0 rounded-xl ${bone}`} />
                <div className="space-y-1.5">
                  <div className={`h-5 w-36 rounded ${bone}`} />
                  <div className={`h-3.5 w-64 rounded ${boneSoft}`} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* Logo & Sidebar Toggles */}
                <div className={`rounded-2xl border p-4 sm:p-5 lg:col-span-1 ${panel}`}>
                  <div className="flex items-center gap-4">
                    <div className={`h-20 w-20 shrink-0 rounded-2xl sm:h-24 sm:w-24 ${bone}`} />
                    <div className="flex-1 space-y-2">
                      <div className={`h-4 w-24 rounded ${bone}`} />
                      <div className={`h-3 w-32 rounded ${boneSoft}`} />
                      <div className="flex gap-2 pt-1">
                        <div className={`h-8 w-24 rounded-xl ${bone}`} />
                        <div className={`h-8 w-20 rounded-xl ${boneSoft}`} />
                      </div>
                    </div>
                  </div>
                  <div
                    className={`mt-4 space-y-3 border-t pt-4 ${
                      darkMode ? "border-slate-800" : "border-slate-200"
                    }`}
                  >
                    {[0, 1].map((idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                          darkMode
                            ? "border-slate-800 bg-slate-950/40"
                            : "border-slate-200 bg-white/80"
                        }`}
                      >
                        <div className="flex-1 space-y-1.5">
                          <div className={`h-3.5 w-40 rounded ${bone}`} />
                          <div className={`h-3 w-full rounded ${boneSoft}`} />
                        </div>
                        <div className={`h-6 w-11 shrink-0 rounded-full ${bone}`} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className={`h-3 w-24 rounded ${boneSoft}`} />
                      <div className={`h-11 w-full rounded-xl border ${panel}`} />
                    </div>
                  ))}
                  <div className="space-y-2 md:col-span-2">
                    <div className={`h-3 w-20 rounded ${boneSoft}`} />
                    <div className={`h-11 w-full rounded-xl border ${panel}`} />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    );
  }

  if (!profile || !settings) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className={`w-full max-w-xl rounded-2xl border p-8 text-center ${darkMode ? "border-slate-800 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-900"}`}>
          <School className="mx-auto mb-4 h-12 w-12 text-blue-500" />
          <h2 className="text-xl font-black">Settings lama la soo gelin karin</h2>
          <p className="mt-2 text-sm opacity-70">Hubi school account-ka iyo internet/offline cache.</p>
          <button onClick={() => void loadSettings()} className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white">
            Try again
          </button>
        </div>
      </div>
    );
  }

  const cardClass = darkMode
    ? "bg-slate-900/60 border-slate-800/90 backdrop-blur-xl"
    : "bg-white/75 border-slate-200/90 backdrop-blur-xl";

  const inputClass = darkMode
    ? "bg-slate-950/80 border-slate-700/80 text-white placeholder:text-slate-500"
    : "bg-white/90 border-slate-200 text-slate-900 placeholder:text-slate-400";

  const mutedClass = darkMode ? "text-slate-400" : "text-slate-500";
  const currentPrimary = settings.id_card_settings.primaryColor;
  const currentBackground = settings.id_card_settings.backgroundColor;

  return (
    <div
      className={`relative min-h-screen w-full min-w-0 overflow-x-clip px-2 py-1.5 font-sans transition-colors duration-300 sm:px-3 sm:py-2 lg:px-4 ${
        darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* Background Ambient Layers with Blue Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: '-720px',
                left: '-150px',
                width: '750px',
                height: '750px',
                background: 'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'
              }}
            />
            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow: '0 0 100px rgba(59, 130, 246, 0.4)'
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${darkMode ? '0.22' : '0.08'}), transparent)`
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,
            backgroundSize: '28px 28px'
          }}
        />

        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="waveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="1" />
              <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={darkMode ? "6" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g filter="url(#glow)" style={{ stroke: 'url(#waveRibbonGrad)', strokeWidth: darkMode ? '2px' : '1.2px', fill: 'none', opacity: darkMode ? 0.95 : 0.65 }}>
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7" />
            <path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4" />
          </g>
        </svg>
      </div>

      <NetworkSensor darkMode={darkMode} />

      {/* CONTAINER-KA WEYN (WAA LA HAYSTAY, TOP MERGING WAA LA YAREEYAY) */}
      <main
        className={`relative z-10 mx-auto w-full min-w-0 max-w-none overflow-hidden rounded-2xl border p-2.5 shadow-sm transition-colors duration-300 sm:rounded-3xl sm:p-3.5 lg:p-4 ${
          darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
        }`}>
        <div className="space-y-3">
          {/* ALL-SCREEN FIT HEADER */}
          <header
            className={`relative flex flex-wrap items-center justify-between gap-2.5 overflow-hidden rounded-2xl border px-3 py-2.5 shadow-sm sm:px-4 sm:py-3 ${
              darkMode
                ? "border-slate-800/90 bg-slate-900/55"
                : "border-blue-100/90 bg-white/70"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20 sm:h-10 sm:w-10">
                <SettingsIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h1 className="truncate text-base font-black tracking-tight sm:text-xl lg:text-2xl">
                    {labels.settings}
                  </h1>
                  <span
                    className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold sm:inline-flex ${
                      darkMode ? "bg-blue-500/15 text-blue-300" : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    <ShieldCheck className="h-3 w-3" /> School control
                  </span>
                </div>
                <p className={`truncate text-[11px] sm:text-xs ${mutedClass}`}>{labels.subtitle}</p>
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center justify-end gap-1.5 sm:w-auto sm:gap-2">
              <div
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold ${
                  darkMode ? "border-slate-700/80 bg-slate-950/50" : "border-slate-200 bg-white/80"
                }`}
              >
                {isOnline ? (
                  <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-amber-500" />
                )}
                <span>{isOnline ? "Online" : "Offline"}</span>
              </div>

              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  darkMode
                    ? "border-slate-700 bg-slate-900/60 hover:bg-slate-800"
                    : "border-slate-200 bg-white/80 hover:bg-slate-50"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{labels.preview}</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => void saveAll()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-black text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60 sm:px-4 sm:text-sm"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>{labels.save}</span>
              </button>
            </div>
          </header>

          {/* TABS GUDAHA CONTAINER-KA: HATAABAN CONTAINER-KA BG/BORDER-KA, BG-GA PAGE-KA AYAA KA DHEX MUUQDA */}
          <nav
            aria-label="Settings tabs"
            className="flex items-center gap-1.5 overflow-x-auto bg-transparent px-0.5 py-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-black transition ${
                    active
                      ? darkMode
                        ? "border-blue-400/40 bg-blue-600/90 text-white shadow-md shadow-blue-600/20"
                        : "border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                      : darkMode
                        ? "border-slate-800/80 bg-[#0B1120]/45 text-slate-300 hover:border-blue-500/35 hover:bg-slate-900/55"
                        : "border-slate-200/80 bg-[#F8FAFC]/55 text-slate-600 hover:border-blue-300 hover:bg-white/75"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.id === "landing" && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-black uppercase ${
                        active ? "bg-white/20 text-white" : "bg-amber-500/15 text-amber-500"
                      }`}
                    >
                      Soon
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* CONTENT AREA (GUDAHA CONTAINER-KA) */}
          <div className="min-w-0 pt-0.5">
            {activeTab === "profile" && (
              <section className="space-y-5">
                <SectionHeader
                  icon={School}
                  title="School Profile"
                  description="Xogta rasmiga ah ee school-ka waxay ka timaaddaa schools table."
                />

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                  <div className={`rounded-2xl border p-4 sm:p-5 lg:col-span-1 ${cardClass}`}>
                    <div className="flex items-center gap-4">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-white sm:h-24 sm:w-24">
                        {profile.logo_url ? (
                          <img src={profile.logo_url} alt="School logo" className="h-full w-full object-contain" />
                        ) : (
                          <ImageIcon className="h-8 w-8 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-black">School Logo</p>
                        <p className={`mt-1 text-xs ${mutedClass}`}>PNG/JPG/WebP · max 2MB</p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-xs font-black text-white transition hover:bg-blue-700 disabled:opacity-60"
                          >
                            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                            Upload logo
                          </button>
                          {profile.logo_url && (
                            <button
                              type="button"
                              onClick={() => void deleteLogo()}
                              disabled={uploading}
                              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-black text-red-600 transition hover:bg-red-100 disabled:opacity-60 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50"
                            >
                              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                              Delete logo
                            </button>
                          )}
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void uploadLogo(file);
                            e.currentTarget.value = "";
                          }}
                        />
                      </div>
                    </div>
                    <div className={`mt-4 border-t pt-4 ${darkMode ? "border-slate-800" : "border-slate-200"}`}>
                      <ToggleCard
                        title={labels.sidebarLogo}
                        description={labels.sidebarLogoDescription}
                        checked={settings.settings?.sidebar?.showSchoolLogo === true}
                        onChange={(checked) =>
                          updateSettings("settings", {
                            ...settings.settings,
                            sidebar: {
                              ...(settings.settings?.sidebar || {}),
                              showSchoolLogo: checked,
                            },
                          })
                        }
                        darkMode={darkMode}
                      />
                      <div className="mt-3">
                        <ToggleCard
                          title={labels.sidebarName}
                          description={labels.sidebarNameDescription}
                          checked={settings.settings?.sidebar?.showSchoolName === true}
                          onChange={(checked) =>
                            updateSettings("settings", {
                              ...settings.settings,
                              sidebar: {
                                ...(settings.settings?.sidebar || {}),
                                showSchoolName: checked,
                              },
                            })
                          }
                          darkMode={darkMode}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-2">
                    <Field label="School Name" value={profile.school_name} onChange={(v) => updateProfile("school_name", v)} inputClass={inputClass} />
                    <Field label="School Code" value={profile.school_code} onChange={(v) => updateProfile("school_code", v)} inputClass={inputClass} />
                    <Field label="Principal Name" value={profile.principal_name} onChange={(v) => updateProfile("principal_name", v)} inputClass={inputClass} />
                    <Field label="Email" type="email" value={profile.email} onChange={(v) => updateProfile("email", v)} inputClass={inputClass} />
                    <Field label="Phone" value={profile.phone} onChange={(v) => updateProfile("phone", v)} inputClass={inputClass} />
                    <Field label="Website" value={profile.website} onChange={(v) => updateProfile("website", v)} inputClass={inputClass} />
                    <Field label="City" value={profile.city} onChange={(v) => updateProfile("city", v)} inputClass={inputClass} />
                    <Field label="Country" value={profile.country} onChange={(v) => updateProfile("country", v)} inputClass={inputClass} />
                    <div className="md:col-span-2">
                      <Field label="Address" value={profile.address} onChange={(v) => updateProfile("address", v)} inputClass={inputClass} />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeTab === "landing" && (
              <section className={`relative isolate flex min-h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-dashed p-6 text-center sm:min-h-[380px] sm:p-10 ${cardClass}`}>
                <div className="relative mx-auto flex w-full max-w-xl flex-col items-center">
                  <div className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border ${darkMode ? "border-blue-400/20 bg-blue-500/10 text-blue-300" : "border-blue-200 bg-blue-50 text-blue-600"}`}>
                    <Globe2 className="h-8 w-8" />
                  </div>
                  <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.16em] text-amber-500">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                    Coming Soon
                  </span>
                  <h2 className="text-2xl font-black tracking-tight sm:text-3xl">Public School Landing Page</h2>
                  <p className={`mt-3 max-w-lg text-sm leading-6 sm:text-base ${mutedClass}`}>
                    Public landing page-ka dugsiga weli lama hawlgelin. Qaybtan waa la diyaarinayaa.
                  </p>
                  <div className={`mt-6 flex w-full max-w-md items-center gap-3 rounded-2xl border p-4 text-left ${darkMode ? "border-slate-800 bg-slate-950/60" : "border-slate-200 bg-white/80"}`}>
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-500">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-black">Under development</p>
                      <p className={`mt-0.5 text-xs leading-5 ${mutedClass}`}>Settings-ka hadda jira ma saameynayaan public website.</p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeTab === "academic" && (
              <section className="space-y-5">
                <SectionHeader icon={GraduationCap} title="Academic Settings" description="Sanad dugsiyeedka Ethiopian Calendar ayaa default ahaan ah 2019." />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <SelectField
                    label="Calendar System"
                    value={settings.calendar_system}
                    onChange={(v) => updateSettings("calendar_system", v as any)}
                    inputClass={inputClass}
                    options={[
                      { value: "ethiopian", label: "Ethiopian Calendar" },
                      { value: "gregorian", label: "Gregorian Calendar" },
                    ]}
                  />
                  <Field
                    label="Academic Year"
                    value={settings.academic_year}
                    onChange={(v) => {
                      updateSettings("academic_year", v);
                      updateProfile("academic_year", v);
                    }}
                    inputClass={inputClass}
                  />
                  <SelectField
                    label="Current Term"
                    value={settings.current_term}
                    onChange={(v) => updateSettings("current_term", v)}
                    inputClass={inputClass}
                    options={[
                      { value: "1", label: "Term 1" },
                      { value: "2", label: "Term 2" },
                      { value: "3", label: "Term 3" },
                    ]}
                  />
                </div>

                <div className={`rounded-2xl border p-4 sm:p-5 ${cardClass}`}>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500" />
                    <div>
                      <p className="font-black">Current academic setup</p>
                      <p className={`mt-1 text-sm ${mutedClass}`}>
                        Calendar: {settings.calendar_system === "ethiopian" ? "Ethiopian" : "Gregorian"} · Academic Year: {settings.academic_year} · Term: {settings.current_term}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeTab === "documents" && (
              <section className="space-y-6">
                <SectionHeader
                  icon={FileText}
                  title="Documents & ID Card Design"
                  description="Dooro midabka school-ka. System-ku si automatic ah ayuu u sameynayaa shades-ka kale."
                />

                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_520px]">
                  <div className="space-y-5">
                    <div className={`rounded-2xl border p-4 sm:p-5 ${cardClass}`}>
                      <div className="mb-4 flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-blue-500" />
                            <h3 className="text-lg font-black">ID Card Color Presets</h3>
                          </div>
                          <p className={`mt-1 text-sm ${mutedClass}`}>Hal midab dooro. Colors-ka kale system-ku si automatic ah ayuu u sameynayaa.</p>
                        </div>
                        <button
                          type="button"
                          onClick={resetIdCardColors}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-black transition ${darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-300 hover:bg-white"}`}
                        >
                          <RotateCcw className="h-4 w-4" />
                          {labels.reset}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {COLOR_PRESETS.map((preset) => {
                          const active = currentPrimary.toUpperCase() === preset.color.toUpperCase();
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => applyColorPreset(preset)}
                              className={`relative rounded-2xl border p-3 text-left transition-all ${
                                active
                                  ? "border-blue-500 ring-2 ring-blue-500/20"
                                  : darkMode
                                    ? "border-slate-800 hover:border-slate-600"
                                    : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <div className="h-12 rounded-xl shadow-inner" style={{ background: preset.color }} />
                              <div className="mt-2 flex items-center justify-between">
                                <div>
                                  <p className="text-sm font-black">{preset.name}</p>
                                  <p className="font-mono text-[10px] opacity-50">{preset.color}</p>
                                </div>
                                {active && (
                                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white">
                                    <Check className="h-4 w-4" />
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => setShowCustomColor((prev) => !prev)}
                          className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-sm font-black transition ${darkMode ? "border-slate-800 hover:bg-slate-900" : "border-slate-200 hover:bg-white"}`}
                        >
                          <span className="flex items-center gap-2">
                            <Palette className="h-4 w-4 text-blue-500" />
                            Custom school color
                          </span>
                          <ChevronDown className={`h-4 w-4 transition-transform ${showCustomColor ? "rotate-180" : ""}`} />
                        </button>

                        {showCustomColor && (
                          <div className={`mt-3 rounded-xl border p-4 ${cardClass}`}>
                            <div className="flex flex-col gap-3 sm:flex-row">
                              <input
                                type="color"
                                value={isValidHex(customColor) ? customColor : "#2563EB"}
                                onChange={(e) => setCustomColor(e.target.value.toUpperCase())}
                                className="h-11 w-14 cursor-pointer rounded-xl border border-slate-300 bg-transparent p-1"
                              />
                              <input
                                value={customColor}
                                onChange={(e) => setCustomColor(e.target.value.toUpperCase())}
                                placeholder="#2563EB"
                                className={`h-11 flex-1 rounded-xl border px-3 font-mono text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                              />
                              <button type="button" onClick={applyCustomColor} className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-black text-white hover:bg-blue-700">
                                Apply
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={`rounded-2xl border p-4 sm:p-5 ${cardClass}`}>
                      <h3 className="text-lg font-black">ID Card Background</h3>
                      <p className={`mb-4 mt-1 text-sm ${mutedClass}`}>White ayaa default ah.</p>
                      <div className="grid grid-cols-3 gap-3">
                        {BACKGROUND_PRESETS.map((background) => {
                          const active = currentBackground.toUpperCase() === background.color.toUpperCase();
                          return (
                            <button
                              key={background.id}
                              type="button"
                              onClick={() => applyBackgroundColor(background.color)}
                              className={`relative rounded-2xl border p-3 transition ${
                                active ? "border-blue-500 ring-2 ring-blue-500/20" : darkMode ? "border-slate-800" : "border-slate-200"
                              }`}
                            >
                              <div className="h-12 rounded-xl border shadow-sm" style={{ background: background.color }} />
                              <p className="mt-2 text-sm font-black">{background.name}</p>
                              {active && (
                                <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white">
                                  <Check className="h-4 w-4" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className={`rounded-2xl border p-4 sm:p-5 ${cardClass}`}>
                      <h3 className="mb-4 text-lg font-black">Other Document Settings</h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {[
                          ["showSchoolLogo", "Show school logo"],
                          ["showWebsite", "Show website"],
                          ["showSchoolEmail", "Show school email"],
                          ["showSchoolPhone", "Show school phone"],
                          ["showSchoolAddress", "Show school address"],
                        ].map(([key, label]) => (
                          <ToggleCard
                            key={key}
                            title={label}
                            description="Document header/footer option."
                            checked={Boolean(settings.document_settings?.[key])}
                            onChange={(checked) =>
                              updateSettings("document_settings", {
                                ...settings.document_settings,
                                [key]: checked,
                              })
                            }
                            darkMode={darkMode}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className={`rounded-2xl border p-4 xl:sticky xl:top-3 ${cardClass}`}>
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h3 className="font-black">ID Card Preview</h3>
                        <p className={`mt-1 text-xs ${mutedClass}`}>430 × 705px design</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewOpen(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-xs font-black text-white"
                      >
                        <Eye className="h-4 w-4" />
                        Full preview
                      </button>
                    </div>
                    <div className="flex justify-center overflow-auto rounded-2xl p-3" style={{ background: darkMode ? "#111827" : "#E2E8F0" }}>
                      <div style={{ transform: "scale(.62)", transformOrigin: "top center", width: 430, height: 437 }}>
                        <StudentIdCard student={previewStudent} school={previewSchool} branch={previewBranch} classInfo={previewClass} />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeTab === "appearance" && (
              <section className="space-y-5">
                <SectionHeader icon={Palette} title="Appearance" description="App theme iyo interface-ka waxaa maamula AppContext." />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className={`rounded-2xl border p-5 ${cardClass}`}>
                    <div className="flex items-center gap-3">
                      <Monitor className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-black">Application Theme</p>
                        <p className={`mt-1 text-sm ${mutedClass}`}>Theme-kan wuxuu ka yimaadaa AppContext.</p>
                      </div>
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className={`rounded-xl border p-4 ${!darkMode ? "border-blue-500 ring-2 ring-blue-500/10" : "border-slate-700"}`}>
                        <div className="mb-3 h-16 rounded-lg border border-slate-200 bg-white" />
                        <p className="text-sm font-black">Light</p>
                      </div>
                      <div className={`rounded-xl border p-4 ${darkMode ? "border-blue-500 ring-2 ring-blue-500/10" : "border-slate-200"}`}>
                        <div className="mb-3 h-16 rounded-lg border border-slate-800 bg-slate-950" />
                        <p className="text-sm font-black">Dark</p>
                      </div>
                    </div>
                  </div>

                  <div className={`rounded-2xl border p-5 ${cardClass}`}>
                    <h3 className="font-black">ID Card Brand Colors</h3>
                    <p className={`mt-1 text-sm ${mutedClass}`}>Primary iyo background-ka ayaa ah labada color ee user-ku maamulo.</p>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="flex h-20 items-end rounded-2xl p-3 font-black text-white shadow-sm" style={{ background: currentPrimary }}>
                        Primary
                      </div>
                      <div className="flex h-20 items-end rounded-2xl border p-3 font-black text-slate-800" style={{ background: currentBackground }}>
                        Background
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeTab === "system" && (
              <section className="space-y-5">
                <div className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 ${cardClass}`}>
                  <div className="flex items-start gap-3 sm:gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-black sm:text-xl">System & Security</h2>
                        <span className={`rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wide ${darkMode ? "bg-emerald-500/10 text-emerald-300" : "bg-emerald-100 text-emerald-700"}`}>
                          Protected metadata
                        </span>
                      </div>
                      <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${mutedClass}`}>
                        School identity, account role, currency iyo connectivity status.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-3 min-[520px]:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                  <InfoBox
                    label="School ID"
                    value={schoolId || "—"}
                    darkMode={darkMode}
                    protectedValue
                    revealed={showSchoolId}
                    onToggleReveal={() => setShowSchoolId((visible) => !visible)}
                    copyable={Boolean(schoolId)}
                    onCopy={async () => {
                      if (!schoolId) return;
                      try {
                        await navigator.clipboard.writeText(schoolId);
                        showSuccess("School ID waa la copy-gareeyay.", "System");
                      } catch {
                        showError("School ID lama copy-gareyn karin.", "System");
                      }
                    }}
                  />
                  <InfoBox label="Role" value={(currentUser as any)?.role || "—"} darkMode={darkMode} icon={<ShieldCheck className="h-4 w-4" />} />
                  <InfoBox label="Currency" value={profile.currency || "ETB"} darkMode={darkMode} icon={<Globe2 className="h-4 w-4" />} />
                </div>

                <div className={`overflow-hidden rounded-2xl border ${cardClass}`}>
                  <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isOnline ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}>
                        {isOnline ? <Wifi className="h-5 w-5" /> : <WifiOff className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-black">Connectivity status</p>
                        <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${mutedClass}`}>
                          {isOnline ? "Settings waxay si toos ah ula xiriirayaan Supabase." : labels.offline}
                        </p>
                      </div>
                    </div>
                    <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-xs font-black ${isOnline ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}>
                      <span className={`h-2 w-2 rounded-full ${isOnline ? "bg-emerald-500" : "bg-amber-500"}`} />
                      {isOnline ? "ONLINE" : "OFFLINE"}
                    </span>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

{/* FULL PREVIEW MODAL */}
{previewOpen &&
  createPortal(
    <div
      className="fixed inset-0 z-[40] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-2 backdrop-blur-md sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setPreviewOpen(false);
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-preview-title"
        className={`my-auto flex max-h-[96dvh] w-full max-w-5xl min-w-0 flex-col overflow-hidden rounded-2xl border shadow-2xl sm:max-h-[95vh] sm:rounded-3xl ${
          darkMode
            ? "border-blue-500/20 bg-slate-900 text-slate-100 shadow-blue-950/40"
            : "border-slate-200 bg-white text-slate-900 shadow-slate-950/20"
        }`}
      >
        {/* HEADER */}
        <header
          className={`relative flex shrink-0 items-center justify-between gap-3 overflow-hidden border-b px-3 py-3 sm:px-5 sm:py-4 ${
            darkMode
              ? "border-slate-800 bg-gradient-to-r from-blue-950/50 to-slate-900"
              : "border-slate-200 bg-gradient-to-r from-blue-50 to-white"
          }`}
        >
          <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative min-w-0">
            <h3
              id="student-preview-title"
              className="text-base font-black sm:text-lg"
            >
              Student ID Card — Live Preview
            </h3>

            <p className={`mt-1 text-xs ${mutedClass}`}>
              Preview-ga wuxuu isticmaalayaa isla StudentIdCard component-ka production-ka.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPreviewOpen(false)}
            aria-label="Close preview"
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
              darkMode
                ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            <X size={19} />
          </button>
        </header>

        {/* BODY */}
        <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-3 sm:p-5">
          <div className="flex min-h-full min-w-[470px] items-center justify-center py-6 sm:py-8">
            <StudentIdCard
              student={previewStudent}
              school={previewSchool}
              branch={previewBranch}
              classInfo={previewClass}
            />
          </div>
        </div>

        {/* FOOTER */}
        <footer
          className={`flex shrink-0 items-center justify-between gap-3 border-t px-3 py-3 sm:px-5 ${
            darkMode
              ? "border-slate-800 bg-[#0B1120]"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <p className={`text-[11px] ${mutedClass}`}>
            Student ID Card Preview
          </p>

          <button
            type="button"
            onClick={() => setPreviewOpen(false)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:brightness-110"
          >
            <X size={16} />
            Close Preview
          </button>
        </footer>
      </section>
    </div>,
    document.body
  )}
    </div>
  );
};

/* =========================================================
   SMALL UI HELPERS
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
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-500">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h2 className="text-lg font-black">{title}</h2>
        <p className="mt-1 text-sm opacity-60">{description}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  inputClass,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  inputClass: string;
  type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-black uppercase tracking-wide opacity-70">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-2 h-11 w-full rounded-xl border px-3 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  inputClass,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  inputClass: string;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div className="relative">
      <label className="text-xs font-black uppercase tracking-wide opacity-70">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-2 h-11 w-full appearance-none rounded-xl border px-3 pr-10 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 opacity-50" />
    </div>
  );
}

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
  onChange: (checked: boolean) => void;
  darkMode: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors sm:gap-4 sm:p-4 ${
        darkMode ? "border-slate-800 bg-slate-950/40" : "border-slate-200 bg-white/80"
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold leading-5">{title}</p>
        <p className={`mt-1 text-xs leading-relaxed ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{description}</p>
      </div>

      <label className="inline-flex shrink-0 cursor-pointer items-center gap-2.5">
        <span className={`text-[10px] font-bold uppercase tracking-wide ${checked ? "text-blue-600" : darkMode ? "text-slate-500" : "text-slate-400"}`}>
          {checked ? "On" : "Off"}
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          aria-label={title}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 ${
            checked
              ? "border-blue-600 bg-blue-600"
              : darkMode
                ? "border-slate-600 bg-slate-700"
                : "border-slate-300 bg-slate-200"
          } ${darkMode ? "peer-focus-visible:ring-offset-slate-950" : "peer-focus-visible:ring-offset-white"}`}
        >
          <span className={`absolute left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${checked ? "translate-x-5" : "translate-x-0"}`} />
        </span>
      </label>
    </div>
  );
}

function InfoBox({
  label,
  value,
  darkMode,
  copyable = false,
  onCopy,
  protectedValue = false,
  revealed = false,
  onToggleReveal,
  icon,
}: {
  label: string;
  value: string;
  darkMode: boolean;
  copyable?: boolean;
  onCopy?: () => void | Promise<void>;
  protectedValue?: boolean;
  revealed?: boolean;
  onToggleReveal?: () => void;
  icon?: React.ReactNode;
}) {
  const maskedValue = value && value !== "—" ? "•".repeat(Math.min(value.length, 28)) : "—";
  const displayedValue = protectedValue && !revealed ? maskedValue : value;

  return (
    <div
      className={`group relative min-w-0 overflow-hidden rounded-2xl border p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
        darkMode
          ? "border-slate-800 bg-gradient-to-br from-slate-900/90 to-slate-950/80 hover:border-blue-500/30"
          : "border-slate-200 bg-gradient-to-br from-white/90 to-slate-50/80 hover:border-blue-200"
      }`}
    >
      <div className="relative flex items-center justify-between gap-2">
        <p className={`text-[10px] font-black uppercase tracking-[0.16em] sm:text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{label}</p>
        {protectedValue ? (
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-black uppercase ${darkMode ? "bg-amber-400/10 text-amber-300" : "bg-amber-50 text-amber-700"}`}>
            <ShieldCheck className="h-3 w-3" /> Private
          </span>
        ) : icon ? (
          <span className="text-blue-500">{icon}</span>
        ) : null}
      </div>
      <div className="relative mt-3 flex min-w-0 items-center gap-2">
        <p className={`min-w-0 flex-1 break-all font-mono text-sm font-extrabold leading-6 sm:text-base ${protectedValue && !revealed ? "tracking-[0.12em]" : "tracking-normal"}`}>
          {displayedValue}
        </p>
        {protectedValue && (
          <button
            type="button"
            onClick={onToggleReveal}
            aria-label={revealed ? "Hide School ID" : "Show School ID"}
            aria-pressed={revealed}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
              darkMode
                ? "border-slate-700 bg-slate-800/70 text-slate-300 hover:border-blue-500/50 hover:text-blue-300"
                : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
            }`}
          >
            {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
        {copyable && (
          <button
            type="button"
            onClick={() => void onCopy?.()}
            aria-label={`Copy ${label}`}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
              darkMode
                ? "border-slate-700 bg-slate-800/70 text-slate-300 hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300"
                : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            }`}
          >
            <Copy className="h-4 w-4" />
          </button>
        )}
      </div>
      {protectedValue && (
        <p className={`relative mt-3 text-[10px] ${darkMode ? "text-slate-500" : "text-slate-400"}`}>
          ID-ga si default ah ayuu u qarsoon yahay. Riix show si aad u aragto.
        </p>
      )}
    </div>
  );
}

export default Settings;