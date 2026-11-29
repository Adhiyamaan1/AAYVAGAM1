import initialSeed from './initialData.json';
import { supabase } from './supabaseClient';
import type {
  Classroom,
  Subject,
  EquipmentItem,
  ChemicalItem,
  VivaQuestion,
  ExperimentAssignment,
  ExperimentSubmission,
  ProtocolItem,
  LabNotification,
  User,
  SiteSetting,
  CoreTeamMember,
  Quiz,
  QuizAttempt,
} from '../types';

// Helper to get / set JSON from localStorage
function getLocal<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(`aayvagam_${key}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return defaultValue;
}

function setLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`aayvagam_${key}`, JSON.stringify(value));
  } catch {}
}

// Initialize seed data if not present in localStorage
function ensureInitialized() {
  if (!localStorage.getItem('aayvagam_classes')) {
    setLocal('classes', initialSeed.classes || []);
  }
  if (!localStorage.getItem('aayvagam_subjects')) {
    setLocal('subjects', initialSeed.subjects || []);
  }
  if (!localStorage.getItem('aayvagam_equipment')) {
    setLocal('equipment', initialSeed.equipment || []);
  }
  if (!localStorage.getItem('aayvagam_chemicals')) {
    setLocal('chemicals', initialSeed.chemicals || []);
  }
  if (!localStorage.getItem('aayvagam_vivas')) {
    setLocal('vivas', initialSeed.vivas || []);
  }
}

// Token storage helpers
export const setTokens = (access: string, refresh: string) => {
  localStorage.setItem('aayvagam_access', access);
  localStorage.setItem('aayvagam_refresh', refresh);
};

export const getToken = (): string | null => localStorage.getItem('aayvagam_access');

export const clearTokens = () => {
  localStorage.removeItem('aayvagam_access');
  localStorage.removeItem('aayvagam_refresh');
};

// Login handler
export const login = async (email: string, password: string) => {
  const demoUsers: Record<string, string> = {
    admin: 'Admin@123',
    student_demo: 'Student@123',
    teacher_demo: 'Teacher@123',
    tech_demo: 'Tech@123',
  };

  if (demoUsers[email] && demoUsers[email] === password) {
    return { token: 'demo-token', role: email.split('_')[0] };
  }

  const base = import.meta.env.VITE_API_URL;
  if (base) {
    try {
      const resp = await fetch(`${base}/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (resp.ok) return resp.json();
    } catch {}
  }

  throw new Error('Invalid credentials');
};

// Resilient API Fetch
export const apiFetch = async <T = any>(
  endpoint: string,
  init?: RequestInit
): Promise<T> => {
  ensureInitialized();

  // Clean endpoint
  const path = endpoint.split('?')[0].replace(/\/+$/, '');
  const method = (init?.method || 'GET').toUpperCase();
  const body = init?.body ? JSON.parse(init.body as string) : null;

  // Try real backend first IF VITE_API_URL is configured and not empty
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl && apiUrl !== '/api') {
    try {
      const token = getToken();
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init?.headers ?? {}),
      };
      const res = await fetch(`${apiUrl}${endpoint}`, { ...init, headers });
      if (res.ok) {
        return (await res.json()) as T;
      }
    } catch {
      // Fall through to resilient local store
    }
  }

  // Local Offline / Demo Handler for persistent CRUD
  return handleLocalRoute<T>(path, method, body);
};

// Internal Mock & Persistent Storage Router
function handleLocalRoute<T>(path: string, method: string, body: any): T {
  const classes = getLocal<Classroom[]>('classes', initialSeed.classes as any);
  const subjects = getLocal<Subject[]>('subjects', initialSeed.subjects as any);
  const equipment = getLocal<EquipmentItem[]>('equipment', initialSeed.equipment as any);
  const chemicals = getLocal<ChemicalItem[]>('chemicals', initialSeed.chemicals as any);
  const vivas = getLocal<VivaQuestion[]>('vivas', initialSeed.vivas as any);
  const assignments = getLocal<ExperimentAssignment[]>('assignments', [
    {
      id: 1,
      classroom: classes[0]?.id || 1,
      classroom_name: classes[0]?.name || 'Molecular Biology Lab',
      title: 'Plasmid Isolation & Restriction Digestion',
      instructions: 'Isolate pUC19 plasmid from E. coli DH5alpha. Perform EcoRI digestion and run on 1.0% Agarose gel.',
      deadline: new Date(Date.now() + 86400000 * 5).toISOString(),
      reference_url: 'https://aayvagam.edu/protocols/puc19',
      submissions_count: 2,
    },
  ]);
  const submissions = getLocal<ExperimentSubmission[]>('submissions', [
    {
      id: 1,
      assignment: 1,
      assignment_title: 'Plasmid Isolation & Restriction Digestion',
      student: 2,
      student_name: 'Kavitha Raman',
      student_email: 'student@aayvagam.edu',
      report_text: 'Purified plasmid showed distinct supercoiled band at 2.7 kb on 1% agarose gel. Digestion with EcoRI yielded a clean single linearized band at 2.68 kb with A260/A280 ratio of 1.84.',
      status: 'submitted',
      grade: 'A+',
      feedback: 'Excellent band resolution and stoichiometric yield.',
      submitted_at: new Date().toISOString(),
    },
  ]);
  const protocols = getLocal<ProtocolItem[]>('protocols', [
    {
      id: 1,
      title: 'Standard Agarose Gel Electrophoresis Protocol',
      classroom: 1,
      classroom_name: 'Molecular Biology Lab',
      version: '1.2',
      objectives: 'Electrophoretic resolution of DNA fragments between 200 bp and 10 kb.',
      materials: ['Agarose Molecular Grade', '1X TAE Buffer', 'GelRed 10000X', 'DNA Ladder 1 kb'],
      steps: [
        'Weigh 1.0 g agarose in 100 mL 1X TAE buffer.',
        'Microwave until completely clear with periodic swirling.',
        'Cool to ~55°C and add 5 µL GelRed dye.',
        'Cast in gel tray with comb and let solidify for 30 minutes.',
        'Load 5 µL samples mixed with 6X loading dye and run at 90V for 60 mins.',
      ],
      safety_notes: 'Wear nitrile gloves and UV-filtering face shield during transillumination.',
      share_token: 'prot-agarose-v12',
      is_shared: true,
      updated_at: new Date().toISOString(),
    },
  ]);
  const notifications = getLocal<LabNotification[]>('notifications', [
    {
      id: 1,
      title: 'Central Instrumentation Facility Update',
      message: 'UV-Vis Spectrophotometer and Thermal Cyclers are fully calibrated and available for experiment slots.',
      category: 'equipment',
      target_role: 'all',
      is_read: false,
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      title: 'Lab Safety Protocol Reminder',
      message: 'All students must wear clean lab coats, nitrile gloves, and closed-toe footwear in the pilot plant.',
      category: 'safety',
      target_role: 'all',
      is_read: false,
      created_at: new Date().toISOString(),
    },
  ]);
  const team = getLocal<CoreTeamMember[]>('team', [
    {
      id: 1,
      name: 'Dr. Arumugam Sundaram',
      role: 'Associate Professor & Principal Investigator',
      image_url: '',
      bio: 'Expert in Recombinant DNA Technology, Fermentation Engineering, and Molecular Bioseparations with 20+ years of research pedagogy.',
      order: 1,
      is_active: true,
    },
    {
      id: 2,
      name: 'Suresh Kumar',
      role: 'Senior Technical Officer (Instrumentation)',
      image_url: '',
      bio: 'In charge of HPLC, Gas Chromatography, Biosafety Cabinets, and Analytical Calibration at Central Instrumentation Facility.',
      order: 2,
      is_active: true,
    },
  ]);
  const siteSettings = getLocal<SiteSetting>('site_settings', {
    college_name: 'AAYVAGAM Institute of Biotechnology',
    department_name: 'Department of Biotechnology & Bioengineering',
    about_text: 'AAYVAGAM is an integrated modern Biotechnology Digital Laboratory, LMS, and Virtual Experimentation Platform empowering next-generation bioscience education.',
    contact_email: 'biotech@aayvagam.edu',
    contact_phone: '+91 44 2235 8001',
    address: 'Centre for Biotechnology, Biotech Tower 4, Anna University Campus, Chennai, Tamil Nadu 600025',
  });

  // 1. TEACHER CLASSES
  if (path === '/teachers/classes') {
    if (method === 'POST') {
      const subjectObj = subjects.find((s) => s.id === Number(body.subject)) || subjects[0];
      const newClass: Classroom = {
        id: Date.now(),
        name: body.name || 'Biotechnology Practical Class',
        subject: Number(body.subject) || 1,
        subject_name: subjectObj?.name || 'Molecular Biology',
        description: body.description || '',
        academic_year: body.academic_year || '2026-2027',
        schedule: body.schedule || 'Mon & Wed 10:00 AM - 12:30 PM',
        class_code: `BT${Math.floor(1000 + Math.random() * 9000)}`,
        teacher_name: 'Dr. Arumugam Sundaram',
        teacher_email: body.teacher_email || 'teacher@aayvagam.edu',
        student_count: 0,
      };
      const updated = [newClass, ...classes];
      setLocal('classes', updated);
      return newClass as any;
    }
    return classes as any;
  }

  // 1b. CLASS STUDENTS
  if (path.match(/\/teachers\/classes\/\d+\/students/)) {
    return [
      { id: 101, student_name: 'Kavitha Raman', student_email: 'student@aayvagam.edu', student_identifier: 'BT2026-042' },
      { id: 102, student_name: 'Praveen Chandran', student_email: 'praveen.c@aayvagam.edu', student_identifier: 'BT2026-018' },
      { id: 103, student_name: 'Sneha Venkatesh', student_email: 'sneha.v@aayvagam.edu', student_identifier: 'BT2026-089' },
    ] as any;
  }

  // 1c. JOIN CLASS
  if (path === '/teachers/classes/join') {
    const code = (body.class_code || '').trim().toUpperCase();
    const matched = classes.find((c) => c.class_code.toUpperCase() === code);
    if (!matched) throw new Error(`Invalid class enrollment code "${code}". Please check with your teacher.`);
    matched.student_count = (matched.student_count || 0) + 1;
    setLocal('classes', classes);
    return { success: true, classroom: matched } as any;
  }

  // 2. LEARNING SUBJECTS
  if (path === '/learning/subjects') {
    return subjects as any;
  }

  // 3. ASSIGNMENTS
  if (path === '/teachers/assignments') {
    if (method === 'POST') {
      const cls = classes.find((c) => c.id === Number(body.classroom)) || classes[0];
      const newAsg: ExperimentAssignment = {
        id: Date.now(),
        classroom: Number(body.classroom) || 1,
        classroom_name: cls?.name || 'Biotechnology Lab',
        title: body.title,
        instructions: body.instructions,
        deadline: body.deadline || new Date(Date.now() + 86400000 * 7).toISOString(),
        reference_url: '',
        submissions_count: 0,
      };
      const updated = [newAsg, ...assignments];
      setLocal('assignments', updated);
      return newAsg as any;
    }
    return assignments as any;
  }

  // 4. SUBMISSIONS & GRADING
  if (path === '/teachers/submissions') {
    if (method === 'POST') {
      const asg = assignments.find((a) => a.id === Number(body.assignment));
      const newSub: ExperimentSubmission = {
        id: Date.now(),
        assignment: Number(body.assignment),
        assignment_title: asg?.title || 'Lab Practical',
        student: 2,
        student_name: 'Kavitha Raman',
        student_email: 'student@aayvagam.edu',
        report_text: body.report_text,
        document_name: body.document_name || '',
        document_url: body.document_url || '',
        status: 'submitted',
        grade: '',
        feedback: '',
        submitted_at: new Date().toISOString(),
      };
      const updated = [newSub, ...submissions];
      setLocal('submissions', updated);
      return newSub as any;
    }
    return submissions as any;
  }

  if (path.match(/\/teachers\/submissions\/\d+\/grade/)) {
    const id = Number(path.split('/')[3]);
    const sub = submissions.find((s) => s.id === id);
    if (sub) {
      sub.grade = body.grade || 'A';
      sub.feedback = body.feedback || 'Evaluated.';
      sub.status = 'graded';
      setLocal('submissions', submissions);
    }
    return { success: true, submission: sub } as any;
  }

  // 5. PROTOCOLS
  if (path === '/teachers/protocols') {
    if (method === 'POST') {
      const newProt: ProtocolItem = {
        id: Date.now(),
        title: body.title,
        classroom: body.classroom ? Number(body.classroom) : null,
        classroom_name: classes.find((c) => c.id === Number(body.classroom))?.name,
        version: body.version || '1.0',
        objectives: body.objectives || '',
        materials: body.materials || ['Standard laboratory reagents and pipettes'],
        steps: Array.isArray(body.steps) ? body.steps : (body.steps || '').split('\n').filter(Boolean),
        safety_notes: body.safety_notes || 'Standard laboratory safety rules apply.',
        share_token: `prot-${Math.random().toString(36).substring(2, 9)}`,
        is_shared: true,
        updated_at: new Date().toISOString(),
      };
      const updated = [newProt, ...protocols];
      setLocal('protocols', updated);
      return newProt as any;
    }
    return protocols as any;
  }

  // 6. EQUIPMENT
  if (path === '/equipment/items') {
    if (method === 'POST') {
      const newEq: EquipmentItem = {
        id: Date.now(),
        equipment_id: body.equipment_id || `EQ-BT-${Math.floor(100 + Math.random() * 900)}`,
        name: body.name,
        category: body.category || 'Molecular Biology',
        location: body.location || 'Central Lab',
        status: body.status || 'available',
        image_url: '',
        purpose: body.purpose || 'Laboratory research and student practical experimentation.',
        working_principle: body.working_principle || 'Standard operational principle.',
        parts_components: ['Main Console', 'Power Cord', 'Digital Display', 'Sample Chamber'],
        operating_instructions: ['Connect to grounded power outlet.', 'Power ON and complete system self-check.', 'Load samples according to SOP.'],
        applications: ['Academic biotechnology practicals', 'Post-graduate research investigations'],
        safety_precautions: ['Do not operate with damaged cables.', 'Maintain safe clearance around vents.'],
        maintenance_info: 'Calibrated annually by Central Instrumentation Facility.',
      };
      const updated = [newEq, ...equipment];
      setLocal('equipment', updated);
      return newEq as any;
    }
    return equipment as any;
  }

  // 7. CHEMICALS & STOCK
  if (path === '/technicians/chemicals') {
    if (method === 'POST') {
      const newChem: ChemicalItem = {
        id: Date.now(),
        name: body.name,
        category: body.category || 'Buffers',
        quantity: Number(body.quantity) || 100,
        unit: body.unit || 'mL',
        min_threshold: Number(body.min_threshold) || 20,
        storage_location: body.storage_location || 'Shelf A1',
        expiry_date: null,
        hazard_class: body.hazard_class || 'Standard',
        safety_info: 'Store in designated container.',
        is_low_stock: false,
      };
      const updated = [newChem, ...chemicals];
      setLocal('chemicals', updated);
      return newChem as any;
    }
    return chemicals as any;
  }

  if (path.match(/\/technicians\/chemicals\/\d+\/stock/)) {
    const id = Number(path.split('/')[3]);
    const chem = chemicals.find((c) => c.id === id);
    if (chem) {
      if (body.transaction_type === 'add') {
        chem.quantity += Number(body.amount);
      } else {
        chem.quantity = Math.max(0, chem.quantity - Number(body.amount));
      }
      chem.is_low_stock = chem.quantity <= chem.min_threshold;
      setLocal('chemicals', chemicals);
    }
    return { success: true, chemical: chem } as any;
  }

  // 8. PRACTICE (VIVA, QUIZZES, ATTEMPTS)
  if (path === '/practice/viva') {
    return vivas as any;
  }

  if (path === '/practice/experiments') {
    return [
      {
        id: 1,
        subject: 1,
        subject_name: 'Microbiology',
        title: 'Gram Staining of Bacteria',
        introduction: 'Differential staining technique to classify bacteria into Gram-positive and Gram-negative based on peptidoglycan thickness.',
        objectives: ['Differentiate bacterial cell walls', 'Perform crystal violet and safranin counter-staining', 'Microscopic observation under 100X oil immersion'],
        required_equipment: ['Compound Microscope', 'Inoculation Loop', 'Bunsen Burner', 'Glass Slides'],
        procedure: [
          'Prepare a thin bacterial smear and heat fix gently.',
          'Flood with Crystal Violet for 60 seconds; wash gently with water.',
          'Apply Grams Iodine for 60 seconds; wash with water.',
          'Decolorize with 95% ethanol dropwise for 15-20 seconds.',
          'Counterstain with Safranin for 45 seconds; wash, blot dry, and observe.',
        ],
        observations: 'Purple cells indicate Gram-positive; pink/red cells indicate Gram-negative.',
        expected_results: 'Staphylococcus aureus appears purple spherical cocci; E. coli appears pink rod-shaped bacilli.',
        practice_exercises: ['Examine smear under oil immersion lens.', 'Calculate bacterial cell dimensions with ocular micrometer.'],
      },
    ] as any;
  }

  if (path === '/practice/quizzes') {
    const quizzes: Quiz[] = [
      {
        id: 1,
        subject: 3,
        subject_name: 'Molecular Biology',
        title: 'PCR & Gel Electrophoresis Diagnostic Quiz',
        description: 'Test your understanding of PCR denaturation, annealing, Taq extension, and agarose matrix migration.',
        time_limit_minutes: 5,
        questions: [
          {
            id: 1,
            quiz: 1,
            question_text: 'At what temperature does standard PCR DNA denaturation occur?',
            options: ['94°C - 98°C', '50°C - 60°C', '72°C', '37°C'],
            correct_index: 0,
            explanation: 'High thermal energy (94–98°C) disrupts hydrogen bonds between complementary base pairs without breaking covalent phosphodiester bonds.',
          },
          {
            id: 2,
            quiz: 1,
            question_text: 'Why does DNA migrate towards the positive anode (+) during agarose gel electrophoresis?',
            options: ['DNA contains positive basic amino acids', 'DNA has a negatively charged sugar-phosphate backbone', 'Ethidium bromide charges the DNA negatively', 'Agarose attracts non-polar molecules'],
            correct_index: 1,
            explanation: 'The phosphate group (PO4^3-) in each nucleotide imparts a constant negative charge-to-mass ratio, driving DNA toward the positive electrode.',
          },
          {
            id: 3,
            quiz: 1,
            question_text: 'What is the optimal extension temperature for Taq DNA Polymerase?',
            options: ['37°C', '55°C', '72°C', '95°C'],
            correct_index: 2,
            explanation: 'Thermus aquaticus (Taq) DNA polymerase displays maximum 5 prime to 3 prime synthetic activity at ~72°C (~1000 bp/minute).',
          },
        ],
      },
    ];
    return quizzes as any;
  }

  if (path === '/practice/attempts') {
    return getLocal<QuizAttempt[]>('quiz_attempts', []) as any;
  }

  if (path.match(/\/practice\/quizzes\/\d+\/submit/)) {
    const attempts = getLocal<QuizAttempt[]>('quiz_attempts', []);
    const newAttempt: QuizAttempt = {
      id: Date.now(),
      quiz: 1,
      quiz_title: 'Molecular Biology Diagnostic Quiz',
      score: 3,
      total_questions: 3,
      time_taken_seconds: body.time_taken_seconds || 120,
      completed_at: new Date().toISOString(),
    };
    setLocal('quiz_attempts', [newAttempt, ...attempts]);
    return { score: 3, total: 3, percentage: 100, passed: true } as any;
  }

  // 9. NOTIFICATIONS / ANNOUNCEMENTS
  if (path === '/technicians/notifications') {
    if (method === 'POST') {
      const newNotif: LabNotification = {
        id: Date.now(),
        title: body.title,
        message: body.message,
        category: body.category || 'announcement',
        target_role: body.target_role || 'all',
        is_read: false,
        created_at: new Date().toISOString(),
      };
      const updated = [newNotif, ...notifications];
      setLocal('notifications', updated);
      return newNotif as any;
    }
    return notifications as any;
  }

  // 10. ADMIN DASHBOARD
  if (path === '/admin/stats') {
    return {
      total_users: 4,
      total_classes: classes.length,
      total_equipment: equipment.length,
      total_chemicals: chemicals.length,
      total_assignments: assignments.length,
      total_submissions: submissions.length,
      active_rate: 98.4,
    } as any;
  }

  if (path === '/admin/users') {
    const users: User[] = [
      {
        id: 1,
        email: 'admin@aayvagam.edu',
        username: 'admin',
        first_name: 'Department',
        last_name: 'Administrator',
        full_name: 'Department Administrator',
        role: 'admin',
        department: 'Biotechnology Administration',
        phone: '+91 44 2235 8001',
        identifier: 'ADMIN-001',
        bio: 'Chief Platform Administrator.',
        avatar_url: '',
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        email: 'student@aayvagam.edu',
        username: 'student_demo',
        first_name: 'Kavitha',
        last_name: 'Raman',
        full_name: 'Kavitha Raman',
        role: 'student',
        department: 'B.Tech Biotechnology (Final Year)',
        phone: '+91 98401 23456',
        identifier: 'BT2026-042',
        bio: 'Biotechnology undergraduate student.',
        avatar_url: '',
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: 3,
        email: 'teacher@aayvagam.edu',
        username: 'teacher_demo',
        first_name: 'Dr. Arumugam',
        last_name: 'Sundaram',
        full_name: 'Dr. Arumugam Sundaram',
        role: 'teacher',
        department: 'Department of Biotechnology',
        phone: '+91 94440 98765',
        identifier: 'FAC-BT-108',
        bio: 'Associate Professor in Genetic Engineering.',
        avatar_url: '',
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: 4,
        email: 'tech@aayvagam.edu',
        username: 'tech_demo',
        first_name: 'Suresh',
        last_name: 'Kumar',
        full_name: 'Suresh Kumar',
        role: 'technician',
        department: 'Central Instrumentation Facility',
        phone: '+91 97910 54321',
        identifier: 'TECH-LAB-019',
        bio: 'Senior Technical Officer.',
        avatar_url: '',
        is_active: true,
        created_at: new Date().toISOString(),
      },
    ];
    return users as any;
  }

  if (path === '/admin/team') {
    if (method === 'POST') {
      const newMember: CoreTeamMember = {
        id: Date.now(),
        name: body.name,
        role: body.role,
        image_url: '',
        bio: body.bio || '',
        order: team.length + 1,
        is_active: true,
      };
      const updated = [...team, newMember];
      setLocal('team', updated);
      return newMember as any;
    }
    return team as any;
  }

  if (path.match(/\/admin\/team\/\d+/)) {
    const id = Number(path.split('/')[3]);
    const updated = team.filter((t) => t.id !== id);
    setLocal('team', updated);
    return { success: true } as any;
  }

  if (path === '/admin/site-settings') {
    if (method === 'PUT') {
      setLocal('site_settings', body);
      return body as any;
    }
    return siteSettings as any;
  }

  if (path === '/admin/audit-logs') {
    return [
      { id: 1, action: 'User Login', user: 'admin@aayvagam.edu', ip: '127.0.0.1', timestamp: new Date().toISOString() },
      { id: 2, action: 'Class Created', user: 'teacher@aayvagam.edu', ip: '127.0.0.1', timestamp: new Date(Date.now() - 3600000).toISOString() },
      { id: 3, action: 'Stock Consumed', user: 'tech@aayvagam.edu', ip: '127.0.0.1', timestamp: new Date(Date.now() - 7200000).toISOString() },
    ] as any;
  }

  // 11. PROFILE
  if (path === '/auth/profile') {
    const user = getLocal<User | null>('demo_user', null);
    if (method === 'PATCH' && user) {
      const updated = { ...user, ...body };
      setLocal('demo_user', updated);
      return updated as any;
    }
    return user as any;
  }

  // 12. AUTH LOGIN & REGISTER
  if (path === '/auth/login') {
    const input = (body?.email || '').trim().toLowerCase();
    const role = body?.role || (input.includes('student') ? 'student' : input.includes('teacher') ? 'teacher' : input.includes('tech') ? 'technician' : 'admin');
    const user: User = {
      id: Date.now(),
      email: input || `${role}@aayvagam.edu`,
      username: input.split('@')[0] || role,
      first_name: role.charAt(0).toUpperCase() + role.slice(1),
      last_name: 'Member',
      full_name: `${role.charAt(0).toUpperCase() + role.slice(1)} Member`,
      role: role as any,
      department: 'Department of Biotechnology',
      phone: '+91 98401 23456',
      identifier: `${role.toUpperCase()}-001`,
      bio: 'AAYVAGAM Member.',
      avatar_url: '',
      is_active: true,
      created_at: new Date().toISOString(),
    };
    return { access: 'demo-access-token', refresh: 'demo-refresh-token', user } as any;
  }

  if (path === '/auth/register') {
    const role = body?.role || 'student';
    const user: User = {
      id: Date.now(),
      email: body?.email || `user@aayvagam.edu`,
      username: (body?.email || '').split('@')[0] || 'user',
      first_name: body?.first_name || 'New',
      last_name: body?.last_name || 'Member',
      full_name: `${body?.first_name || 'New'} ${body?.last_name || 'Member'}`.trim(),
      role: role as any,
      department: 'Department of Biotechnology',
      phone: body?.phone || '',
      identifier: body?.identifier || `BT-${Math.floor(100 + Math.random() * 900)}`,
      bio: 'Enrolled biotechnology student.',
      avatar_url: '',
      is_active: true,
      created_at: new Date().toISOString(),
    };
    return { access: 'demo-access-token', refresh: 'demo-refresh-token', user } as any;
  }

  // Default fallback for any other unhandled endpoint
  return [] as any;
}
