/**
 * ============================================================================
 * School Flow - Enterprise Master Configuration
 * File: config.js
 * ============================================================================
 */

window.APP_CONFIG = {
  // Supabase PostgreSQL Credentials
  SUPABASE_URL: "https://gazougwkdizhtozjuaen.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_XnUMUYmZlu3GNFfF2AgVBQ_2D6uIVhJ",

  // Google Apps Script (GAS) Google Drive Proxy Web App URL
  GAS_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbytgvlN8IOOVdZo2fM5ho-I8khxl-hZvw_iviEXpDpgzLL8N7AFaGrkwKYegK-V6RPmwA/exec",

  // Storage Keys
  STORAGE_KEYS: {
    USER: "school_flow_sb_user",
    SCHEDULES: "school_flow_schedules_cache",
    HOMEWORKS: "school_flow_homeworks_cache"
  },

  // Color Mapping Presets for Subjects
  SUBJECT_COLORS: [
    { name: "คณิตศาสตร์", color: "#3B82F6", bg: "#DCFCE7", text: "#166534" },
    { name: "วิทยาศาสตร์", color: "#F59E0B", bg: "#FFEDD5", text: "#9A3412" },
    { name: "ภาษา", color: "#10B981", bg: "#DBEAFE", text: "#1E40AF" },
    { name: "ศิลปะ", color: "#A855F7", bg: "#F3E8FF", text: "#6B21A8" },
    { name: "ทั่วไป", color: "#6B7280", bg: "#E1E3E4", text: "#374151" }
  ],

  DAYS_MAP: {
    1: { short: "จัน.", full: "วันจันทร์" },
    2: { short: "อัง.", full: "วันอังคาร" },
    3: { short: "พุธ", full: "วันพุธ" },
    4: { short: "พฤ.", full: "วันพฤหัสบดี" },
    5: { short: "ศุก.", full: "วันศุกร์" },
    6: { short: "เสาร์", full: "วันเสาร์" },
    7: { short: "อา.", full: "วันอาทิตย์" }
  }
};
