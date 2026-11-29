export type UserRole = 'student' | 'teacher' | 'technician' | 'admin';

export interface User {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  department: string;
  phone: string;
  identifier: string;
  bio: string;
  avatar_url: string;
  is_active: boolean;
  created_at: string;
}

export interface CoreTeamMember {
  id: number;
  name: string;
  role: string;
  image_url: string;
  bio: string;
  order: number;
  is_active: boolean;
}

export interface SiteSetting {
  college_name: string;
  department_name: string;
  about_text: string;
  contact_email: string;
  contact_phone: string;
  address: string;
}

export interface StudyMaterial {
  id: number;
  topic: number;
  title: string;
  material_type: 'pdf' | 'diagram' | 'video' | 'note';
  file: string | null;
  external_url: string;
  created_at: string;
}

export interface Topic {
  id: number;
  module: number;
  title: string;
  learning_objectives: string[];
  content: string;
  practical_notes: string;
  diagram_url: string;
  video_url: string;
  related_experiments: string[];
  materials: StudyMaterial[];
}

export interface ModuleItem {
  id: number;
  subject: number;
  title: string;
  description: string;
  topics: Topic[];
}

export interface Subject {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  modules: ModuleItem[];
}

export interface EquipmentItem {
  id: number;
  equipment_id: string;
  name: string;
  category: string;
  location: string;
  status: 'available' | 'in_use' | 'maintenance' | 'out_of_order';
  image_url: string;
  purpose: string;
  working_principle: string;
  parts_components: string[];
  operating_instructions: string[];
  applications: string[];
  safety_precautions: string[];
  maintenance_info: string;
}

export interface DictionaryTerm {
  id: number;
  term: string;
  category: string;
  pronunciation: string;
  definition_en: string;
  explanation_ta: string;
  related_terms: string[];
  animation_key: string;
}

export interface TechniqueAnimation {
  id: number;
  title: string;
  slug: string;
  category: string;
  introduction: string;
  purpose: string;
  required_materials: string[];
  steps: string[];
  safety_notes: string;
  learning_objectives: string[];
  animation_type: string;
  video_url: string;
}

export interface VivaQuestion {
  id: number;
  subject: number;
  subject_name: string;
  question: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface ExperimentPractice {
  id: number;
  subject: number;
  subject_name: string;
  title: string;
  introduction: string;
  objectives: string[];
  required_equipment: string[];
  procedure: string[];
  observations: string;
  expected_results: string;
  practice_exercises: string[];
}

export interface QuizQuestion {
  id: number;
  quiz: number;
  question_text: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface Quiz {
  id: number;
  subject: number;
  subject_name: string;
  title: string;
  description: string;
  time_limit_minutes: number;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: number;
  quiz: number;
  quiz_title: string;
  score: number;
  total_questions: number;
  time_taken_seconds: number;
  completed_at: string;
}

export interface Classroom {
  id: number;
  name: string;
  subject: number;
  subject_name: string;
  description: string;
  academic_year: string;
  schedule: string;
  class_code: string;
  teacher_name: string;
  teacher_email: string;
  student_count: number;
}

export interface ExperimentAssignment {
  id: number;
  classroom: number;
  classroom_name: string;
  title: string;
  instructions: string;
  deadline: string;
  reference_url: string;
  submissions_count: number;
}

export interface ExperimentSubmission {
  id: number;
  assignment: number;
  assignment_title: string;
  student: number;
  student_name: string;
  student_email: string;
  report_text: string;
  document_name?: string;
  document_url?: string;
  status: 'submitted' | 'reviewed' | 'graded';
  grade: string;
  feedback: string;
  submitted_at: string;
}

export interface ProtocolItem {
  id: number;
  title: string;
  classroom: number | null;
  classroom_name?: string;
  version: string;
  objectives: string;
  materials: string[];
  steps: string[];
  safety_notes: string;
  share_token: string;
  is_shared: boolean;
  updated_at: string;
}

export interface ChemicalItem {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  min_threshold: number;
  storage_location: string;
  expiry_date: string | null;
  hazard_class: string;
  safety_info: string;
  is_low_stock: boolean;
}

export interface LabNotification {
  id: number;
  title: string;
  message: string;
  category: string;
  target_role: string;
  is_read: boolean;
  created_at: string;
}
