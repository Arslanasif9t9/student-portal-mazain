// Types mirror the schema in supabase/database/schema.sql and the API
// contracts in Section 9 of the build guide. Admin-only student fields
// (drop_reason, dropped_date, fingerprint_id, notes) are intentionally
// left out of every type here — the student side must never see them.

export interface StudentSession {
  token: string;
  student_id: string;
  name: string;
}

export interface StudentProfile {
  name: string;
  roll_no: string;
  contact: string | null;
  email: string | null;
  department: string | null;
  course: string | null;
  admission_date: string | null;
  photo_url: string | null;
  status: "active" | "dropped";
}

export interface AttendanceRecord {
  date: string;
  status: "present" | "absent" | "leave";
}

export interface CourseInfo {
  name: string;
  timing: string | null;
}

export interface FeeRecord {
  month: string;
  fee_amount: number;
  paid_amount: number;
  status: "paid" | "pending" | "partial";
  paid_date: string | null;
}

export interface FeesResponse {
  history: FeeRecord[];
  total_amount: number;
  paid_amount: number;
  pending_amount: number;
  due_date: string | null;
  show_alert: boolean;
}

export interface EditRequest {
  id: string;
  field_name: string;
  old_value: string | null;
  new_value: string;
  status: "pending" | "approved" | "rejected";
  requested_at: string;
  reviewed_at?: string | null;
}

export interface CertificateInfo {
  certificate_no: string;
  course_name: string;
  issue_date: string;
}
