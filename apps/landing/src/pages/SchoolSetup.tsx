import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Globe2,
  Loader2,
  MapPin,
  User,
  X,
ShieldCheck,
} from "lucide-react";
import type {
  AuthChangeEvent,
  Session,
} from "@supabase/supabase-js";

// @ts-ignore
import { supabase } from "../lib/supabase.js";

const SCHOOL_APP_URL =
  import.meta.env.VITE_SCHOOL_APP_URL || "http://localhost:5171";
/* =========================================================
   TYPES
========================================================= */

type SchoolType =
  | "KG"
  | "Primary"
  | "Secondary"
  | "KG & Primary"
  | "Primary & Secondary"
  | "KG, Primary & Secondary"
  | "University"
  | "College"
  | "Other";

type Step = 1 | 2 | 3;

/* =========================================================
   DATA
========================================================= */

const schoolTypes: SchoolType[] = [
  "KG",
  "Primary",
  "Secondary",
  "KG & Primary",
  "Primary & Secondary",
  "KG, Primary & Secondary",
  "University",
  "College",
  "Other",
];

const currencies = [
  {
    code: "ETB",
    name: "Ethiopian Birr",
    symbol: "Br",
  },
  {
    code: "USD",
    name: "US Dollar",
    symbol: "$",
  },
  {
    code: "KES",
    name: "Kenyan Shilling",
    symbol: "KSh",
  },
  {
    code: "SOS",
    name: "Somali Shilling",
    symbol: "Sh",
  },
  {
    code: "DJF",
    name: "Djiboutian Franc",
    symbol: "Fdj",
  },
  {
    code: "GBP",
    name: "British Pound",
    symbol: "£",
  },
  {
    code: "EUR",
    name: "Euro",
    symbol: "€",
  },
];

const timezones = [
  {
    value: "Africa/Addis_Ababa",
    label: "Ethiopia — East Africa Time (EAT)",
  },
  {
    value: "Africa/Nairobi",
    label: "Kenya — East Africa Time (EAT)",
  },
  {
    value: "Africa/Mogadishu",
    label: "Somalia — East Africa Time (EAT)",
  },
  {
    value: "Africa/Djibouti",
    label: "Djibouti — East Africa Time (EAT)",
  },
  {
    value: "Africa/Kampala",
    label: "Uganda — East Africa Time (EAT)",
  },
  {
    value: "Africa/Dar_es_Salaam",
    label: "Tanzania — East Africa Time (EAT)",
  },
  {
    value: "Africa/Cairo",
    label: "Egypt — Eastern European Time",
  },
  {
    value: "UTC",
    label: "UTC",
  },
];

/* =========================================================
   HELPERS
========================================================= */

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error
  ) {
    return String(
      (error as { message: unknown }).message
    );
  }

  return "Something went wrong.";
}

/* =========================================================
   COMPONENT
========================================================= */

export default function SchoolSetup() {
  const navigate = useNavigate();

  /* =======================================================
     STATE
  ======================================================= */

  const [step, setStep] = useState<Step>(1);

  const [loadingUser, setLoadingUser] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [userId, setUserId] = useState("");

  /* Owner */
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");

  /* School */
  const [schoolName, setSchoolName] = useState("");

  const [schoolType, setSchoolType] =
    useState<SchoolType>(
      "KG, Primary & Secondary"
    );

  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");

  /* Branch */
  const [branchName, setBranchName] =
    useState("Main Branch");

  /* Regional */
  const [currency, setCurrency] = useState("ETB");

  const [timezone, setTimezone] = useState(
    "Africa/Addis_Ababa"
  );

  const [error, setError] = useState("");
  const [showExitModal, setShowExitModal] = useState(false);

  /* =======================================================
     AUTH SESSION
  ======================================================= */

  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      try {
        setLoadingUser(true);
        setError("");

        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (!session?.user) {
          if (mounted) {
            setError(
              "Your registration session could not be found. Please go back and register again."
            );
          }

          return;
        }

        const user = session.user;
        const metadata = user.user_metadata ?? {};

        if (!mounted) return;

        setUserId(user.id);

        const name =
          metadata.full_name ||
          metadata.name ||
          metadata.owner_name ||
          "";

        setOwnerName(name);
        setOwnerEmail(user.email ?? "");
      } catch (err) {
        if (mounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (mounted) {
          setLoadingUser(false);
        }
      }
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (
        _event: AuthChangeEvent,
        session: Session | null
      ) => {
        if (!session?.user) return;

        const user = session.user;
        const metadata = user.user_metadata ?? {};

        setUserId(user.id);

        setOwnerName(
          metadata.full_name ||
            metadata.name ||
            metadata.owner_name ||
            ""
        );

        setOwnerEmail(user.email ?? "");

        setError("");
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
  const handlePopState = () => {
    if (submitting) {
      window.history.pushState(null, "", window.location.href);
      return;
    }

    window.history.pushState(null, "", window.location.href);
    setShowExitModal(true);
  };

  // Prevent accidental browser back
  window.history.pushState(null, "", window.location.href);

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener(
      "popstate",
      handlePopState
    );
  };
}, [submitting]);

  /* =======================================================
     STEP VALIDATION
  ======================================================= */

  function validateStep(currentStep: Step) {
    setError("");

    if (currentStep === 1) {
      if (!schoolName.trim()) {
        setError("Please enter your school name.");
        return false;
      }

      if (!schoolType) {
        setError("Please select your school type.");
        return false;
      }

      if (!branchName.trim()) {
        setError("Please enter your main branch name.");
        return false;
      }

      return true;
    }

    if (currentStep === 2) {
      if (!ownerName.trim()) {
        setError("Please enter the owner's name.");
        return false;
      }

      if (!ownerEmail) {
        setError(
          "Your account email could not be found."
        );
        return false;
      }

      return true;
    }

    return true;
  }

  /* =======================================================
     NEXT STEP
  ======================================================= */

  function handleNext() {
    if (!validateStep(step)) return;

    if (step < 3) {
      setStep((current) =>
        (current + 1) as Step
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }

  /* =======================================================
     PREVIOUS STEP
  ======================================================= */

  function handleBack() {
  if (submitting) return;

  setError("");

  // Step 1 cannot leave the setup directly
  if (step === 1) {
    setShowExitModal(true);
    return;
  }

  setStep((current) => (current - 1) as Step);

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

  /* =======================================================
     SUBMIT
  ======================================================= */

  async function handleSubmit(
    event: FormEvent
  ) {
    event.preventDefault();

    if (submitting) return;

    if (!validateStep(3)) return;

    setSubmitting(true);
    setError("");

    let createdBusinessId: string | null = null;
    let createdSchoolId: string | null = null;
    let createdBranchId: string | null = null;

    try {
      /* ===================================================
         1. VERIFY SESSION
      =================================================== */

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      if (!session?.user) {
        throw new Error(
          "Auth session missing. Please go back to registration and try again."
        );
      }

      const user = session.user;

      /* ===================================================
         2. VALIDATION
      =================================================== */

      if (!schoolName.trim()) {
        throw new Error(
          "Please enter your school name."
        );
      }

      if (!ownerName.trim()) {
        throw new Error(
          "Please enter the owner's name."
        );
      }

      if (!user.email) {
        throw new Error(
          "Your account email could not be found."
        );
      }

      /* ===================================================
         3. CREATE BUSINESS
         
         BUSINESS
             ↓
         SCHOOL
             ↓
         SCHOOL BRANCH
             ↓
         USER
      =================================================== */

     const baseSlug =
  createSlug(schoolName) || "school";

const uniqueSlug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;

     const { data: business, error: businessError } =
  await supabase
    .from("businesses")
    .insert({
      name: schoolName.trim(),
      slug: uniqueSlug,
      email: user.email,
      phone: phone.trim() || null,
      business_type: "school",
      status: "active",
      subscription_plan: "standard",
    })
    .select("id")
    .single();

      if (businessError) {
        throw businessError;
      }

      if (!business?.id) {
        throw new Error(
          "Business was created but its ID was not returned."
        );
      }

      createdBusinessId = business.id;

      /* ===================================================
         4. CREATE SCHOOL
      =================================================== */

      const {
        data: school,
        error: schoolError,
      } = await supabase
        .from("schools")
        .insert({
          business_id: business.id,
          school_name: schoolName.trim(),
          school_type: schoolType,
          principal_name: ownerName.trim(),
          email: user.email,
          phone: phone.trim() || null,
          address: address.trim() || null,
          city: city.trim() || null,
          country: "Ethiopia",
          timezone,
          currency,
          status: "active",
        })
        .select("id")
        .single();

      if (schoolError) {
        throw schoolError;
      }

      if (!school?.id) {
        throw new Error(
          "School was created but its ID was not returned."
        );
      }

      createdSchoolId = school.id;

      /* ===================================================
         5. CREATE DEFAULT BRANCH
      =================================================== */

     const { data: branch, error: branchError } = await supabase
  .from("school_branches")
  .insert({
    school_id: school.id,
    branch_name: branchName.trim() || "Main Branch",
    location: address.trim() || city.trim() || "Main Location",
    phone: phone.trim() || null,
    currency,
    timezone,
    status: "active",
  })
  .select("id")
  .single();

if (branchError) {
  throw branchError;
}

if (!branch?.id) {
  throw new Error(
    "School branch was created but its ID was not returned."
  );
}

createdBranchId = branch.id;

      /* ===================================================
         6. FIND OWNER ROLE
      =================================================== */

     const { data: ownerRole, error: ownerRoleError } =
  await supabase
    .from("roles")
    .select("id, role")
    .eq("role", "owner")
    .maybeSingle();

if (ownerRoleError) {
  throw ownerRoleError;
}

if (!ownerRole?.id) {
  throw new Error(
    'The "owner" role does not exist in the roles table. Please create it first.'
  );
}

      /* ===================================================
         7. CREATE USER PROFILE
      =================================================== */

      const { error: userError } =
        await supabase
          .from("users")
          .upsert(
            {
              id: user.id,
              business_id: business.id,
              school_id: school.id,
              school_branch_id: branch.id,
              role_id: ownerRole.id,
              name: ownerName.trim(),
              phone:
                phone.trim() || null,
              status: "active",
              is_super_admin: false,
            },
            {
              onConflict: "id",
            }
          );

      if (userError) {
        throw userError;
      }

      /* ===================================================
         8. SAVE SCHOOL CONTEXT
      =================================================== */

      localStorage.setItem(
        "maamulx_school_context",
        JSON.stringify({
          businessId: business.id,
          schoolId: school.id,
          branchId: branch.id,
          schoolName:
            schoolName.trim(),
          schoolType,
          currency,
          timezone,
        })
      );

      /* ===================================================
         9. GO TO SCHOOL ERP
      =================================================== */
window.location.href = SCHOOL_APP_URL;
    } catch (err) {
      console.error(
        "School setup failed:",
        err
      );

      /* ===================================================
         CLEANUP
      =================================================== */

      try {
        if (createdBranchId) {
          await supabase
            .from("school_branches")
            .delete()
            .eq(
              "id",
              createdBranchId
            );
        }

        if (createdSchoolId) {
          await supabase
            .from("schools")
            .delete()
            .eq(
              "id",
              createdSchoolId
            );
        }

        if (createdBusinessId) {
          await supabase
            .from("businesses")
            .delete()
            .eq(
              "id",
              createdBusinessId
            );
        }
      } catch (cleanupError) {
        console.error(
          "Setup cleanup failed:",
          cleanupError
        );
      }

      setError(
        getErrorMessage(err)
      );
    } finally {
      setSubmitting(false);
    }
  }

  /* =======================================================
     LOADING
  ======================================================= */

  if (loadingUser) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 shadow-xl">
            <Loader2
              size={25}
              className="animate-spin text-white"
            />
          </div>

          <p className="text-sm font-semibold text-slate-600">
            Preparing your setup...
          </p>
        </div>
      </main>
    );
  }

  /* =======================================================
     STEP CONFIG
  ======================================================= */

  const steps = [
    {
      number: 1,
      title: "School",
      description: "School information",
      icon: GraduationCap,
    },
    {
      number: 2,
      title: "Owner",
      description: "Owner information",
      icon: User,
    },
    {
      number: 3,
      title: "Settings",
      description: "Regional settings",
      icon: Globe2,
    },
  ];

  /* =======================================================
     UI
  ======================================================= */

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/40 px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-4xl">

        {/* =================================================
            TOP BAR
        ================================================= */}

       <div className="mb-6 flex items-center justify-between sm:mb-8">
  <button
    type="button"
    onClick={handleBack}
    disabled={submitting}
    className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:pointer-events-none disabled:opacity-50 sm:px-4 sm:text-sm"
  >
    <ArrowLeft
      size={16}
      className="transition-transform group-hover:-translate-x-0.5 sm:h-[17px] sm:w-[17px]"
    />

    <span>Back</span>
  </button>

  <div className="flex items-center gap-2">
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 shadow-lg">
      <span className="text-sm font-black text-white">
        M
      </span>

      <span className="text-sm font-black text-blue-500">
        X
      </span>
    </div>

    <span className="hidden text-lg font-black tracking-tight text-slate-950 sm:block">
      Maamul
      <span className="text-blue-500">X</span>
    </span>
  </div>
</div>

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-8 text-center">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-blue-600">
            <GraduationCap size={14} />

            School Setup
          </div>

          <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
            Set up your school
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
            A few details and your school will be ready
            for MaamulX School ERP.
          </p>
        </div>

        {/* =================================================
            PROGRESS
        ================================================= */}

        <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm backdrop-blur-xl sm:mb-8 sm:p-5">

          <div className="flex items-center justify-between">

            {steps.map(
              (item, index) => {
                const Icon = item.icon;

                const completed =
                  step > item.number;

                const active =
                  step === item.number;

                return (
                  <div
                    key={item.number}
                    className="flex flex-1 items-center"
                  >

                    <div className="flex items-center gap-3">

                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 transition-all duration-300 ${
                          completed
                            ? "border-blue-600 bg-blue-600 text-white"
                            : active
                            ? "border-blue-600 bg-blue-50 text-blue-600 shadow-lg shadow-blue-600/10"
                            : "border-slate-200 bg-slate-50 text-slate-400"
                        }`}
                      >
                        {completed ? (
                          <Check
                            size={18}
                            strokeWidth={3}
                          />
                        ) : (
                          <Icon size={18} />
                        )}
                      </div>

                      <div className="hidden sm:block">
                        <p
                          className={`text-xs font-black ${
                            active ||
                            completed
                              ? "text-slate-950"
                              : "text-slate-400"
                          }`}
                        >
                          Step{" "}
                          {item.number}
                        </p>

                        <p
                          className={`text-xs font-semibold ${
                            active
                              ? "text-blue-600"
                              : "text-slate-500"
                          }`}
                        >
                          {item.title}
                        </p>
                      </div>
                    </div>

                    {index <
                      steps.length -
                        1 && (
                      <div className="mx-2 h-px flex-1 bg-slate-200 sm:mx-6">
                        <motion.div
                          initial={false}
                          animate={{
                            width:
                              step >
                              item.number
                                ? "100%"
                                : "0%",
                          }}
                          transition={{
                            duration: 0.4,
                          }}
                          className="h-full bg-blue-600"
                        />
                      </div>
                    )}
                  </div>
                );
              }
            )}

          </div>

        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{
                opacity: 0,
                y: -8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -8,
              }}
              className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 shadow-sm"
            >
              <p className="text-sm font-semibold text-red-700">
                {error}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* =================================================
            FORM CARD
        ================================================= */}

        <form onSubmit={handleSubmit}>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 sm:rounded-3xl sm:shadow-2xl">

            <AnimatePresence mode="wait">

              {/* =================================================
                  STEP 1
              ================================================= */}

              {step === 1 && (
                <motion.section
                  key="step-1"
                  initial={{
                    opacity: 0,
                    x: 25,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  exit={{
                    opacity: 0,
                    x: -25,
                  }}
                  transition={{
                    duration: 0.25,
                  }}
                  className="p-6 sm:p-8 lg:p-10"
                >

                  <div className="mb-8 flex items-start gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50">
                      <GraduationCap
                        size={23}
                        className="text-blue-600"
                      />
                    </div>

                    <div>
                      <h2 className="text-xl font-black text-slate-950">
                        School information
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Tell us about your school and its
                        main branch.
                      </p>
                    </div>

                  </div>

                  <div className="grid gap-5 md:grid-cols-2">

                    {/* SCHOOL NAME */}

                    <div className="md:col-span-2">

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        School name
                      </label>

                      <div className="relative">

                        <Building2
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />

                        <input
                          value={schoolName}
                          onChange={(e) =>
                            setSchoolName(
                              e.target.value
                            )
                          }
                          required
                          placeholder="e.g. Jigjiga Modern Academy"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        />

                      </div>

                      <p className="mt-2 text-xs text-slate-400">
                        This name will also be used as your MaamulX organization name.
                      </p>

                    </div>

                    {/* SCHOOL TYPE */}

                    <div>

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        School type
                      </label>

                      <div className="relative">

                        <GraduationCap
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />

                        <select
                          value={schoolType}
                          onChange={(e) =>
                            setSchoolType(
                              e.target
                                .value as SchoolType
                            )
                          }
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-10 text-sm font-medium outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        >
                          {schoolTypes.map(
                            (type) => (
                              <option
                                key={type}
                                value={type}
                              >
                                {type}
                              </option>
                            )
                          )}
                        </select>

                        <ChevronDown
                          size={17}
                          className="pointer-events-none absolute right-4 top-3.5 text-slate-400"
                        />

                      </div>

                    </div>

                    {/* BRANCH */}

                    <div>

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Main branch
                      </label>

                      <div className="relative">

                        <Building2
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />

                        <input
                          value={branchName}
                          onChange={(e) =>
                            setBranchName(
                              e.target.value
                            )
                          }
                          placeholder="Main Branch"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        />

                      </div>

                    </div>

                    {/* PHONE */}

                    <div>

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        School phone
                      </label>

                      <input
                        value={phone}
                        onChange={(e) =>
                          setPhone(
                            e.target.value
                          )
                        }
                        placeholder="+251 9..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                      />

                    </div>

                    {/* CITY */}

                    <div>

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        City
                      </label>

                      <div className="relative">

                        <MapPin
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />

                        <input
                          value={city}
                          onChange={(e) =>
                            setCity(
                              e.target.value
                            )
                          }
                          placeholder="Jigjiga"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        />

                      </div>

                    </div>

                    {/* ADDRESS */}

                    <div className="md:col-span-2">

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Address
                      </label>

                      <input
                        value={address}
                        onChange={(e) =>
                          setAddress(
                            e.target.value
                          )
                        }
                        placeholder="School address"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                      />

                    </div>

                  </div>

                </motion.section>
              )}

              {/* =================================================
                  STEP 2
              ================================================= */}

              {step === 2 && (
                <motion.section
                  key="step-2"
                  initial={{
                    opacity: 0,
                    x: 25,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  exit={{
                    opacity: 0,
                    x: -25,
                  }}
                  transition={{
                    duration: 0.25,
                  }}
                  className="p-6 sm:p-8 lg:p-10"
                >

                  <div className="mb-8 flex items-start gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50">
                      <User
                        size={23}
                        className="text-emerald-600"
                      />
                    </div>

                    <div>
                      <h2 className="text-xl font-black text-slate-950">
                        Owner information
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        This account will become the school owner.
                      </p>
                    </div>

                  </div>

                  <div className="grid gap-6 md:grid-cols-2">

                    {/* OWNER NAME */}

                    <div>

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Owner name
                      </label>

                      <div className="relative">

                        <User
                          size={18}
                          className="absolute left-4 top-3.5 text-slate-400"
                        />

                        <input
                          value={ownerName}
                          onChange={(e) =>
                            setOwnerName(
                              e.target.value
                            )
                          }
                          required
                          placeholder="Full name"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        />

                      </div>

                    </div>

                    {/* EMAIL */}

                    <div>

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Account email
                      </label>

                      <input
                        value={ownerEmail}
                        disabled
                        className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-3.5 text-sm text-slate-500 outline-none"
                      />

                      <p className="mt-2 text-xs text-slate-400">
                        This email is connected to your MaamulX account.
                      </p>

                    </div>

                  </div>

                  {/* INFO CARD */}

                  <div className="mt-8 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">

                    <div className="flex gap-3">

                      <CheckCircle2
                        size={20}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <div>

                        <p className="text-sm font-bold text-emerald-900">
                          School owner access
                        </p>

                        <p className="mt-1 text-xs leading-5 text-emerald-700">
                          You will automatically receive owner access to your school ERP. You can later add administrators, teachers and other staff.
                        </p>

                      </div>

                    </div>

                  </div>

                </motion.section>
              )}

              {/* =================================================
                  STEP 3
              ================================================= */}

              {step === 3 && (
                <motion.section
                  key="step-3"
                  initial={{
                    opacity: 0,
                    x: 25,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  exit={{
                    opacity: 0,
                    x: -25,
                  }}
                  transition={{
                    duration: 0.25,
                  }}
                  className="p-6 sm:p-8 lg:p-10"
                >

                  <div className="mb-8 flex items-start gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50">
                      <Globe2
                        size={23}
                        className="text-indigo-600"
                      />
                    </div>

                    <div>
                      <h2 className="text-xl font-black text-slate-950">
                        Regional settings
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        Choose how your school handles currency and time.
                      </p>
                    </div>

                  </div>

                  <div className="grid gap-6 md:grid-cols-2">

                    {/* CURRENCY */}

                    <div>

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Currency
                      </label>

                      <div className="relative">

                        <select
                          value={currency}
                          onChange={(e) =>
                            setCurrency(
                              e.target.value
                            )
                          }
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-10 text-sm font-medium outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        >
                          {currencies.map(
                            (item) => (
                              <option
                                key={
                                  item.code
                                }
                                value={
                                  item.code
                                }
                              >
                                {item.code} —{" "}
                                {item.name}{" "}
                                (
                                {
                                  item.symbol
                                }
                                )
                              </option>
                            )
                          )}
                        </select>

                        <ChevronDown
                          size={17}
                          className="pointer-events-none absolute right-4 top-3.5 text-slate-400"
                        />

                      </div>

                    </div>

                    {/* TIMEZONE */}

                    <div>

                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Time zone
                      </label>

                      <div className="relative">

                        <select
                          value={timezone}
                          onChange={(e) =>
                            setTimezone(
                              e.target.value
                            )
                          }
                          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-10 text-sm font-medium outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                        >
                          {timezones.map(
                            (item) => (
                              <option
                                key={
                                  item.value
                                }
                                value={
                                  item.value
                                }
                              >
                                {item.label}
                              </option>
                            )
                          )}
                        </select>

                        <ChevronDown
                          size={17}
                          className="pointer-events-none absolute right-4 top-3.5 text-slate-400"
                        />

                      </div>

                    </div>

                  </div>

                  {/* SUMMARY */}

                  <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">

                    <p className="mb-4 text-xs font-black uppercase tracking-wider text-slate-400">
                      Setup summary
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">

                      <div>
                        <p className="text-xs text-slate-400">
                          School
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {schoolName ||
                            "Your school"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          School type
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {schoolType}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Owner
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {ownerName ||
                            "School owner"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Branch
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {branchName ||
                            "Main Branch"}
                        </p>
                      </div>

                    </div>

                  </div>

                  {/* SUCCESS INFO */}

                  <div className="mt-6 flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">

                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-blue-600"
                    />

                    <div>

                      <p className="text-sm font-bold text-blue-900">
                        Almost ready
                      </p>

                      <p className="mt-1 text-xs leading-5 text-blue-700">
                        Click Complete Setup and your school organization, school profile and main branch will be created automatically.
                      </p>

                    </div>

                  </div>

                </motion.section>
              )}

            </AnimatePresence>

            {/* =================================================
                FOOTER ACTIONS
            ================================================= */}

            <div className="border-t border-slate-100 bg-slate-50/70 p-5 sm:p-7">

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">

                {/* BACK */}

                <button
                  type="button"
                  onClick={handleBack}
                  disabled={submitting}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 sm:w-auto sm:min-w-[160px]"
                >
                  <ArrowLeft
                    size={17}
                    className="transition-transform group-hover:-translate-x-0.5"
                  />

                  Back
                </button>

                {/* NEXT / COMPLETE */}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 sm:w-auto sm:min-w-[160px]"
                  >
                    Continue

                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[210px]"
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />

                        Creating school...
                      </>
                    ) : (
                      <>
                        Complete Setup

                        <ArrowRight
                          size={18}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </button>
                )}

              </div>

              <p className="mt-4 text-center text-[11px] leading-5 text-slate-400">
                By continuing, your school will be created as a MaamulX organization with a default branch.
              </p>

            </div>

          </div>

        </form>

        {/* =================================================
            FOOTER
        ================================================= */}

        <p className="mt-6 text-center text-xs text-slate-400">
          MaamulX School Management
        </p>

      </div>

      <AnimatePresence>
  {showExitModal && (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.96,
          y: 15,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          scale: 0.96,
          y: 15,
        }}
        transition={{
          duration: 0.2,
        }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Top glow */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue-100/70 blur-3xl" />

        {/* Close */}
        <button
          type="button"
          onClick={() => setShowExitModal(false)}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="relative p-6 sm:p-8">
          {/* Icon */}

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-sm">
            <ShieldCheck size={27} />
          </div>

          {/* Content */}

          <h3 className="mt-6 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
            Leave School Setup?
          </h3>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Your school setup is not complete yet. If you
            leave now, you will need to complete the setup
            before accessing your School ERP.
          </p>

          {/* Warning */}

          <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="flex gap-3">
              <CheckCircle2
                size={19}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <p className="text-xs font-semibold leading-5 text-blue-800">
                Your information entered in this setup may
                not be saved until you complete the process.
              </p>
            </div>
          </div>

          {/* Actions */}

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setShowExitModal(false)}
              className="order-1 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 sm:order-none"
            >
              Continue Setup
            </button>

            <button
              type="button"
              onClick={() => {
                setShowExitModal(false);
                navigate("/register");
              }}
              className="rounded-xl bg-slate-950 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-950/10 transition hover:bg-slate-800"
            >
              Leave Setup
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>
    </main>
  );
}