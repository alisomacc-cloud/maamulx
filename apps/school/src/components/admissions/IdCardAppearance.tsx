import React, { useMemo, useState } from "react";
import StudentIdCard, {
  DEFAULT_ID_CARD_THEME,
  StudentIdCardTheme,
} from "./StudentIdCard";

import {
  Palette,
  RotateCcw,
  Check,
  ChevronDown,
  ChevronUp,
  Paintbrush,
} from "lucide-react";

import type {
  SchoolInfo,
  SchoolBranch,
  SchoolClass,
  StudentWithRelations,
} from "./admissionTypes";

/* =========================================================
   TYPES
========================================================= */

export interface IdCardAppearanceProps {
  student: StudentWithRelations;
  school: SchoolInfo;
  branch?: SchoolBranch | null;
  classInfo?: SchoolClass | null;

  /**
   * Optional initial theme.
   * Later this can come from your existing school settings.
   */
  initialTheme?: Partial<StudentIdCardTheme>;

  /**
   * Called whenever the theme changes.
   * Parent can save it later without changing DB schema here.
   */
  onThemeChange?: (theme: StudentIdCardTheme) => void;
}

/* =========================================================
   COLOR PRESETS
========================================================= */

interface IdCardPreset {
  id: string;
  name: string;
  colors: StudentIdCardTheme;
}

const ID_CARD_PRESETS: IdCardPreset[] = [
  {
    id: "blue",
    name: "Blue",
    colors: {
      primaryColor: "#2563EB",
      primaryDarkColor: "#1E3A8A",
      primaryLightColor: "#3B82F6",
      backgroundColor: "#FFFFFF",
      fontColor: "#123B78",
      accentColor: "#3B82F6",
      footerColor: "#06285A",
      borderColor: "#CFE0FA",
      mutedColor: "#475569",
    },
  },

  {
    id: "green",
    name: "Green",
    colors: {
      primaryColor: "#16A34A",
      primaryDarkColor: "#14532D",
      primaryLightColor: "#22C55E",
      backgroundColor: "#FFFFFF",
      fontColor: "#14532D",
      accentColor: "#22C55E",
      footerColor: "#064E3B",
      borderColor: "#BBF7D0",
      mutedColor: "#475569",
    },
  },

  {
    id: "red",
    name: "Red",
    colors: {
      primaryColor: "#DC2626",
      primaryDarkColor: "#7F1D1D",
      primaryLightColor: "#EF4444",
      backgroundColor: "#FFFFFF",
      fontColor: "#7F1D1D",
      accentColor: "#EF4444",
      footerColor: "#5F1111",
      borderColor: "#FECACA",
      mutedColor: "#475569",
    },
  },

  {
    id: "purple",
    name: "Purple",
    colors: {
      primaryColor: "#7C3AED",
      primaryDarkColor: "#4C1D95",
      primaryLightColor: "#8B5CF6",
      backgroundColor: "#FFFFFF",
      fontColor: "#4C1D95",
      accentColor: "#8B5CF6",
      footerColor: "#35136F",
      borderColor: "#DDD6FE",
      mutedColor: "#475569",
    },
  },

  {
    id: "orange",
    name: "Orange",
    colors: {
      primaryColor: "#EA580C",
      primaryDarkColor: "#7C2D12",
      primaryLightColor: "#F97316",
      backgroundColor: "#FFFFFF",
      fontColor: "#7C2D12",
      accentColor: "#F97316",
      footerColor: "#5C1D0A",
      borderColor: "#FED7AA",
      mutedColor: "#475569",
    },
  },

  {
    id: "teal",
    name: "Teal",
    colors: {
      primaryColor: "#0D9488",
      primaryDarkColor: "#134E4A",
      primaryLightColor: "#14B8A6",
      backgroundColor: "#FFFFFF",
      fontColor: "#134E4A",
      accentColor: "#14B8A6",
      footerColor: "#083F3A",
      borderColor: "#99F6E4",
      mutedColor: "#475569",
    },
  },

  {
    id: "navy",
    name: "Navy",
    colors: {
      primaryColor: "#1E40AF",
      primaryDarkColor: "#172554",
      primaryLightColor: "#3B82F6",
      backgroundColor: "#FFFFFF",
      fontColor: "#172554",
      accentColor: "#2563EB",
      footerColor: "#0B173F",
      borderColor: "#BFDBFE",
      mutedColor: "#475569",
    },
  },
];

/* =========================================================
   COLOR FIELD
========================================================= */

interface ColorFieldProps {
  label: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
}

const ColorField: React.FC<ColorFieldProps> = ({
  label,
  description,
  value,
  onChange,
}) => {
  return (
    <div className="mx-color-field">
      <div className="mx-color-info">
        <div className="mx-color-label-row">
          <span
            className="mx-color-preview"
            style={{ backgroundColor: value }}
          />

          <span className="mx-color-label">{label}</span>
        </div>

        {description && (
          <span className="mx-color-description">{description}</span>
        )}
      </div>

      <div className="mx-color-control">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
        />

        <input
          type="text"
          value={value.toUpperCase()}
          onChange={(e) => {
            const next = e.target.value;

            if (/^#[0-9A-Fa-f]{0,6}$/.test(next)) {
              onChange(next);
            }
          }}
          maxLength={7}
          spellCheck={false}
          aria-label={`${label} hex value`}
        />
      </div>
    </div>
  );
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

const IdCardAppearance: React.FC<IdCardAppearanceProps> = ({
  student,
  school,
  branch,
  classInfo,
  initialTheme,
  onThemeChange,
}) => {
  const [theme, setTheme] = useState<StudentIdCardTheme>(() => ({
    ...DEFAULT_ID_CARD_THEME,
    ...initialTheme,
  }));

  const [showAdvanced, setShowAdvanced] = useState(false);

  const [activePreset, setActivePreset] = useState<string | null>(() => {
    const initial = {
      ...DEFAULT_ID_CARD_THEME,
      ...initialTheme,
    };

    const found = ID_CARD_PRESETS.find(
      (preset) =>
        preset.colors.primaryColor === initial.primaryColor &&
        preset.colors.backgroundColor === initial.backgroundColor &&
        preset.colors.fontColor === initial.fontColor
    );

    return found?.id ?? null;
  });

  /* =========================================================
     UPDATE THEME
  ========================================================= */

  const updateTheme = (
    key: keyof StudentIdCardTheme,
    value: string
  ) => {
    setTheme((current) => {
      const next = {
        ...current,
        [key]: value,
      };

      setActivePreset(null);
      onThemeChange?.(next);

      return next;
    });
  };

  /* =========================================================
     APPLY PRESET
  ========================================================= */

  const applyPreset = (preset: IdCardPreset) => {
    const nextTheme = {
      ...preset.colors,
    };

    setTheme(nextTheme);
    setActivePreset(preset.id);

    onThemeChange?.(nextTheme);
  };

  /* =========================================================
     RESET
  ========================================================= */

  const resetTheme = () => {
    const nextTheme = {
      ...DEFAULT_ID_CARD_THEME,
    };

    setTheme(nextTheme);
    setActivePreset("blue");

    onThemeChange?.(nextTheme);
  };

  /* =========================================================
     THEME CSS
  ========================================================= */

  const panelStyle = useMemo(
    () =>
      ({
        "--appearance-primary": theme.primaryColor,
        "--appearance-primary-dark": theme.primaryDarkColor,
        "--appearance-background": theme.backgroundColor,
      }) as React.CSSProperties,
    [theme]
  );

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="mx-id-card-appearance" style={panelStyle}>
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mx-appearance-header">
        <div className="mx-appearance-title-area">
          <div className="mx-appearance-icon">
            <Palette size={21} />
          </div>

          <div>
            <h2>ID Card Appearance</h2>
            <p>
              Customize the colors of your student ID card.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="mx-reset-button"
          onClick={resetTheme}
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      {/* =====================================================
          PRESETS
      ===================================================== */}

      <section className="mx-appearance-section">
        <div className="mx-section-heading">
          <div>
            <h3>Color Presets</h3>
            <p>Choose a ready-made school color theme.</p>
          </div>
        </div>

        <div className="mx-preset-grid">
          {ID_CARD_PRESETS.map((preset) => {
            const selected = activePreset === preset.id;

            return (
              <button
                type="button"
                key={preset.id}
                className={`mx-preset-card ${
                  selected ? "is-selected" : ""
                }`}
                onClick={() => applyPreset(preset)}
              >
                <span
                  className="mx-preset-circle"
                  style={{
                    background: `linear-gradient(
                      135deg,
                      ${preset.colors.primaryColor} 0%,
                      ${preset.colors.primaryDarkColor} 100%
                    )`,
                  }}
                >
                  {selected && <Check size={18} />}
                </span>

                <span className="mx-preset-name">
                  {preset.name}
                </span>

                <span
                  className="mx-preset-mini"
                  style={{
                    backgroundColor:
                      preset.colors.backgroundColor,
                    borderColor: preset.colors.borderColor,
                  }}
                >
                  <span
                    style={{
                      backgroundColor:
                        preset.colors.primaryColor,
                    }}
                  />
                  <span
                    style={{
                      backgroundColor:
                        preset.colors.accentColor,
                    }}
                  />
                  <span
                    style={{
                      backgroundColor:
                        preset.colors.footerColor,
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* =====================================================
          MAIN COLORS
      ===================================================== */}

      <section className="mx-appearance-section">
        <div className="mx-section-heading">
          <div>
            <h3>Main Colors</h3>
            <p>
              These colors control the main visual identity of
              the ID card.
            </p>
          </div>
        </div>

        <div className="mx-color-grid">
          <ColorField
            label="Primary / Shapes"
            description="Main shapes, wave and card accents"
            value={theme.primaryColor}
            onChange={(value) =>
              updateTheme("primaryColor", value)
            }
          />

          <ColorField
            label="Background"
            description="Main card background"
            value={theme.backgroundColor}
            onChange={(value) =>
              updateTheme("backgroundColor", value)
            }
          />

          <ColorField
            label="Font"
            description="Main text and headings"
            value={theme.fontColor}
            onChange={(value) =>
              updateTheme("fontColor", value)
            }
          />

          <ColorField
            label="Accent"
            description="Small highlights and details"
            value={theme.accentColor}
            onChange={(value) =>
              updateTheme("accentColor", value)
            }
          />
        </div>
      </section>

      {/* =====================================================
          ADVANCED
      ===================================================== */}

      <section className="mx-appearance-section">
        <button
          type="button"
          className="mx-advanced-toggle"
          onClick={() => setShowAdvanced((value) => !value)}
        >
          <div className="mx-advanced-left">
            <Paintbrush size={18} />

            <div>
              <strong>Advanced Colors</strong>
              <span>
                Fine-tune footer, border and supporting colors
              </span>
            </div>
          </div>

          {showAdvanced ? (
            <ChevronUp size={18} />
          ) : (
            <ChevronDown size={18} />
          )}
        </button>

        {showAdvanced && (
          <div className="mx-advanced-content">
            <div className="mx-color-grid">
              <ColorField
                label="Primary Dark"
                description="Dark version of the primary color"
                value={theme.primaryDarkColor}
                onChange={(value) =>
                  updateTheme("primaryDarkColor", value)
                }
              />

              <ColorField
                label="Primary Light"
                description="Light version of the primary color"
                value={theme.primaryLightColor}
                onChange={(value) =>
                  updateTheme("primaryLightColor", value)
                }
              />

              <ColorField
                label="Footer"
                description="Bottom footer area"
                value={theme.footerColor}
                onChange={(value) =>
                  updateTheme("footerColor", value)
                }
              />

              <ColorField
                label="Border"
                description="Card and image borders"
                value={theme.borderColor}
                onChange={(value) =>
                  updateTheme("borderColor", value)
                }
              />

              <ColorField
                label="Muted Text"
                description="Secondary information"
                value={theme.mutedColor}
                onChange={(value) =>
                  updateTheme("mutedColor", value)
                }
              />
            </div>
          </div>
        )}
      </section>

      {/* =====================================================
          LIVE PREVIEW
      ===================================================== */}

      <section className="mx-appearance-section mx-preview-section">
        <div className="mx-section-heading">
          <div>
            <h3>Live Preview</h3>
            <p>
              Your changes appear immediately on the student ID
              card.
            </p>
          </div>
        </div>

        <div className="mx-preview-wrapper">
          <div className="mx-preview-card">
            <StudentIdCard
              student={student}
              school={school}
              branch={branch}
              classInfo={classInfo}
              theme={theme}
            />
          </div>
        </div>
      </section>

      {/* =====================================================
          CSS
      ===================================================== */}

      <style>{`
        .mx-id-card-appearance {
          width: 100%;
          color: #0f172a;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 22px;
          overflow: hidden;
          box-shadow: 0 12px 35px rgba(15, 23, 42, 0.08);
        }

        .mx-appearance-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 22px 24px;
          border-bottom: 1px solid #e2e8f0;
          background: linear-gradient(
            135deg,
            #ffffff 0%,
            #f8fafc 100%
          );
        }

        .mx-appearance-title-area {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .mx-appearance-icon {
          width: 44px;
          height: 44px;
          flex: 0 0 44px;
          border-radius: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          background: linear-gradient(
            135deg,
            var(--appearance-primary),
            var(--appearance-primary-dark)
          );
          box-shadow: 0 8px 18px rgba(37, 99, 235, 0.2);
        }

        .mx-appearance-title-area h2 {
          margin: 0;
          font-size: 18px;
          line-height: 1.25;
          font-weight: 800;
          color: #0f172a;
        }

        .mx-appearance-title-area p {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 13px;
          line-height: 1.4;
        }

        .mx-reset-button {
          border: 1px solid #dbe3ef;
          background: #ffffff;
          color: #334155;
          height: 38px;
          padding: 0 13px;
          border-radius: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition:
            background 0.18s ease,
            border-color 0.18s ease,
            transform 0.18s ease;
        }

        .mx-reset-button:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          transform: translateY(-1px);
        }

        .mx-appearance-section {
          padding: 22px 24px;
          border-bottom: 1px solid #e2e8f0;
        }

        .mx-appearance-section:last-child {
          border-bottom: 0;
        }

        .mx-section-heading {
          margin-bottom: 16px;
        }

        .mx-section-heading h3 {
          margin: 0;
          color: #0f172a;
          font-size: 15px;
          font-weight: 800;
        }

        .mx-section-heading p {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 12px;
        }

        /* ===============================
           PRESETS
        =============================== */

        .mx-preset-grid {
          display: grid;
          grid-template-columns: repeat(
            auto-fit,
            minmax(105px, 1fr)
          );
          gap: 11px;
        }

        .mx-preset-card {
          min-width: 0;
          padding: 12px 9px;
          border: 1px solid #e2e8f0;
          border-radius: 15px;
          background: #ffffff;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          transition:
            border-color 0.18s ease,
            box-shadow 0.18s ease,
            transform 0.18s ease;
        }

        .mx-preset-card:hover {
          border-color: var(--appearance-primary);
          transform: translateY(-2px);
          box-shadow: 0 7px 18px rgba(15, 23, 42, 0.08);
        }

        .mx-preset-card.is-selected {
          border-color: var(--appearance-primary);
          box-shadow:
            0 0 0 2px rgba(37, 99, 235, 0.08),
            0 8px 20px rgba(15, 23, 42, 0.08);
        }

        .mx-preset-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          box-shadow:
            inset 0 0 0 1px rgba(255, 255, 255, 0.25),
            0 5px 12px rgba(15, 23, 42, 0.14);
        }

        .mx-preset-name {
          color: #334155;
          font-size: 12px;
          font-weight: 700;
        }

        .mx-preset-mini {
          width: 54px;
          height: 8px;
          border-radius: 999px;
          border: 1px solid;
          display: flex;
          overflow: hidden;
        }

        .mx-preset-mini span {
          flex: 1;
          display: block;
        }

        /* ===============================
           COLOR GRID
        =============================== */

        .mx-color-grid {
          display: grid;
          grid-template-columns: repeat(
            2,
            minmax(0, 1fr)
          );
          gap: 12px;
        }

        .mx-color-field {
          min-width: 0;
          padding: 14px;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
        }

        .mx-color-info {
          min-width: 0;
        }

        .mx-color-label-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .mx-color-preview {
          width: 14px;
          height: 14px;
          flex: 0 0 14px;
          border-radius: 50%;
          border: 1px solid rgba(15, 23, 42, 0.12);
        }

        .mx-color-label {
          color: #1e293b;
          font-size: 13px;
          font-weight: 750;
        }

        .mx-color-description {
          display: block;
          margin-top: 4px;
          color: #64748b;
          font-size: 11px;
          line-height: 1.4;
        }

        .mx-color-control {
          flex: 0 0 auto;
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .mx-color-control input[type="color"] {
          width: 34px;
          height: 34px;
          padding: 0;
          border: 0;
          border-radius: 9px;
          background: transparent;
          cursor: pointer;
          overflow: hidden;
        }

        .mx-color-control input[type="color"]::-webkit-color-swatch-wrapper {
          padding: 0;
        }

        .mx-color-control input[type="color"]::-webkit-color-swatch {
          border: 1px solid #dbe3ef;
          border-radius: 8px;
        }

        .mx-color-control input[type="text"] {
          width: 78px;
          height: 34px;
          padding: 0 8px;
          border: 1px solid #dbe3ef;
          border-radius: 8px;
          background: #f8fafc;
          color: #334155;
          font-size: 11px;
          font-weight: 700;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco,
            Consolas, "Liberation Mono", monospace;
          outline: none;
        }

        .mx-color-control input[type="text"]:focus {
          border-color: var(--appearance-primary);
          box-shadow:
            0 0 0 3px rgba(37, 99, 235, 0.08);
        }

        /* ===============================
           ADVANCED
        =============================== */

        .mx-advanced-toggle {
          width: 100%;
          border: 0;
          background: transparent;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          color: #334155;
          cursor: pointer;
          text-align: left;
        }

        .mx-advanced-left {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .mx-advanced-left > svg {
          color: var(--appearance-primary);
        }

        .mx-advanced-left strong {
          display: block;
          color: #1e293b;
          font-size: 13px;
          font-weight: 800;
        }

        .mx-advanced-left span {
          display: block;
          margin-top: 3px;
          color: #64748b;
          font-size: 11px;
        }

        .mx-advanced-content {
          margin-top: 18px;
          padding-top: 18px;
          border-top: 1px solid #e2e8f0;
        }

        /* ===============================
           PREVIEW
        =============================== */

        .mx-preview-section {
          background: #f8fafc;
        }

        .mx-preview-wrapper {
          min-height: 730px;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          background:
            radial-gradient(
              circle at 20% 20%,
              rgba(148, 163, 184, 0.09),
              transparent 35%
            ),
            #eef2f7;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 24px;
          overflow: auto;
        }

        .mx-preview-card {
          width: 430px;
          min-width: 430px;
          display: flex;
          justify-content: center;
          align-items: flex-start;
        }

        .mx-preview-card > * {
          max-width: 430px;
        }

        /* ===============================
           RESPONSIVE
        =============================== */

        @media (max-width: 760px) {
          .mx-appearance-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .mx-reset-button {
            width: 100%;
          }

          .mx-color-grid {
            grid-template-columns: 1fr;
          }

          .mx-preview-wrapper {
            justify-content: flex-start;
          }
        }

        @media (max-width: 520px) {
          .mx-appearance-section {
            padding: 18px 15px;
          }

          .mx-appearance-header {
            padding: 18px 15px;
          }

          .mx-preset-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .mx-color-field {
            align-items: flex-start;
            flex-direction: column;
          }

          .mx-color-control {
            width: 100%;
          }

          .mx-color-control input[type="text"] {
            flex: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default IdCardAppearance;