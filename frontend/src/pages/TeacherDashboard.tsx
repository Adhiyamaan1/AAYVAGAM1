import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  ClipboardList,
  Copy,
  FileCheck,
  FolderPlus,
  GraduationCap,
  LayoutDashboard,
  Plus,
  Share2,
  Sparkles,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { DashboardLayout, type NavItem } from '../components/DashboardLayout';
import { TeacherGridBackground } from '../components/effects/TeacherGridBackground';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type {
  Classroom,
  ExperimentAssignment,
  ExperimentSubmission,
  LabNotification,
  ProtocolItem,
  Subject,
} from '../types';

const DEFAULT_SUBJECTS = [
  { id: 1, name: 'Microbiology' },
  { id: 2, name: 'Biochemistry' },
  { id: 3, name: 'Molecular Biology' },
  { id: 4, name: 'Cell Biology' },
  { id: 5, name: 'Bioinformatics' },
  { id: 6, name: 'Immunology' },
  { id: 7, name: 'Bioprocess Engineering' },
  { id: 8, name: 'Genetic Engineering' },
];

const STANDARD_EXPERIMENT_TEMPLATES = [
  {
    title: 'Plasmid Isolation & EcoRI Restriction Digestion',
    instructions: 'Isolate pUC19 plasmid DNA from recombinant E. coli DH5α using alkaline lysis. Perform EcoRI restriction digestion at 37°C for 60 mins and analyze linear vs. supercoiled bands on 1.0% agarose gel.',
  },
  {
    title: 'PCR Amplification of 16S rRNA Bacterial Gene',
    instructions: 'Set up a 25 µL PCR reaction utilizing universal bacterial 27F and 1492R primers with Taq Polymerase. Program 35 thermal cycles: 95°C denaturation, 55°C annealing, 72°C extension.',
  },
  {
    title: 'SDS-PAGE Separation of Total Microbial Proteins',
    instructions: 'Prepare 12% polyacrylamide resolving gel and 4% stacking gel. Denature protein samples in 2X Laemmli buffer at 95°C for 5 minutes. Run at 100V and stain with Coomassie Brilliant Blue R-250.',
  },
  {
    title: 'Bacterial Gram Staining & Cellular Morphology Analysis',
    instructions: 'Prepare thin bacterial smear on clean slide. Heat-fix and sequentially apply Crystal Violet (60s), Gram\'s Iodine (60s), 95% Ethanol decolorizer (15s), and Safranin counterstain (45s). Examine under 100X oil immersion.',
  },
  {
    title: 'Enzyme Kinetics & Specific Activity of Alpha-Amylase',
    instructions: 'Determine Michaelis-Menten constant (Km) and Vmax of salivary alpha-amylase using soluble starch substrate (0.1% to 1.0%) and DNSA colorimetric reagent at 540 nm.',
  },
  {
    title: 'Bacterial Heat-Shock Transformation & Blue-White Screening',
    instructions: 'Transform competent E. coli cells with pUC19 plasmid via 42°C heat-shock (90s). Plate on LB agar supplemented with Ampicillin (100 µg/mL), IPTG (0.1 mM), and X-Gal (40 µg/mL). Calculate transformation efficiency (CFU/µg).',
  },
];

export const TeacherDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>(DEFAULT_SUBJECTS as any);
  const [assignments, setAssignments] = useState<ExperimentAssignment[]>([]);
  const [submissions, setSubmissions] = useState<ExperimentSubmission[]>([]);
  const [protocols, setProtocols] = useState<ProtocolItem[]>([]);
  const [notifications, setNotifications] = useState<LabNotification[]>([]);
  const [selectedClassStudents, setSelectedClassStudents] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [createdCodeBanner, setCreatedCodeBanner] = useState<{ name: string; code: string } | null>(null);

  // Create Class form
  const [clsName, setClsName] = useState('');
  const [clsSubject, setClsSubject] = useState('1');
  const [clsEmail, setClsEmail] = useState(user?.email || 'teacher@aayvagam.edu');
  const [clsYear, setClsYear] = useState('2026-2027');
  const [clsSemester, setClsSemester] = useState('Semester IV');
  const [clsSchedule, setClsSchedule] = useState('Mon & Wed 10:00 AM - 12:30 PM');
  const [clsDesc, setClsDesc] = useState('');

  // Assignment form
  const [asgClass, setAsgClass] = useState('');
  const [asgTemplate, setAsgTemplate] = useState('');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgInstr, setAsgInstr] = useState('');
  const [asgDeadline, setAsgDeadline] = useState('');

  // Protocol form
  const [protTitle, setProtTitle] = useState('');
  const [protClass, setProtClass] = useState('');
  const [protVersion, setProtVersion] = useState('1.0');
  const [protObj, setProtObj] = useState('');
  const [protSteps, setProtSteps] = useState('');
  const [protSafety, setProtSafety] = useState('Standard laboratory goggles, nitrile gloves, and closed footwear mandatory.');

  // Grading state
  const [gradeMap, setGradeMap] = useState<Record<number, { grade: string; feedback: string }>>({});

  const loadAll = () => {
    apiFetch<Classroom[]>('/teachers/classes/').then((c) => {
      setClasses(c);
      if (c.length && !asgClass) setAsgClass(String(c[0].id));
    }).catch(() => {});

    apiFetch<Subject[]>('/learning/subjects/').then((s) => {
      if (s && s.length) {
        setSubjects(s);
        if (!clsSubject) setClsSubject(String(s[0].id));
      }
    }).catch(() => {});

    apiFetch<ExperimentAssignment[]>('/teachers/assignments/').then(setAssignments).catch(() => {});
    apiFetch<ExperimentSubmission[]>('/teachers/submissions/').then(setSubmissions).catch(() => {});
    apiFetch<ProtocolItem[]>('/teachers/protocols/').then(setProtocols).catch(() => {});
    apiFetch<LabNotification[]>('/technicians/notifications/').then(setNotifications).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    try {
      const res: any = await apiFetch('/teachers/classes/', {
        method: 'POST',
        body: JSON.stringify({
          name: clsName,
          subject: Number(clsSubject),
          teacher_email: clsEmail,
          academic_year: `${clsYear} (${clsSemester})`,
          schedule: clsSchedule,
          description: clsDesc,
        }),
      });

      const newCode = res?.class_code || `BT${Math.floor(1000 + Math.random() * 9000)}`;
      setCreatedCodeBanner({ name: clsName, code: newCode });
      setClsName('');
      setClsDesc('');
      setStatusMsg(`Class "${clsName}" successfully created! Student Enrollment Code: ${newCode}`);
      setActiveTab('classes');
      loadAll();
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to create class.');
    }
  };

  const handleTemplateSelect = (idxStr: string) => {
    setAsgTemplate(idxStr);
    if (idxStr !== '') {
      const tmpl = STANDARD_EXPERIMENT_TEMPLATES[Number(idxStr)];
      if (tmpl) {
        setAsgTitle(tmpl.title);
        setAsgInstr(tmpl.instructions);
      }
    }
  };

  const createAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/teachers/assignments/', {
        method: 'POST',
        body: JSON.stringify({
          classroom: Number(asgClass || (classes[0]?.id ?? 1)),
          title: asgTitle,
          instructions: asgInstr,
          deadline: asgDeadline ? new Date(asgDeadline).toISOString() : new Date(Date.now() + 86400000 * 7).toISOString(),
        }),
      });
      setAsgTitle('');
      setAsgInstr('');
      setAsgTemplate('');
      setStatusMsg('Experiment assignment published successfully to students!');
      loadAll();
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to publish assignment.');
    }
  };

  const createProtocol = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/teachers/protocols/', {
        method: 'POST',
        body: JSON.stringify({
          title: protTitle,
          classroom: protClass ? Number(protClass) : null,
          version: protVersion,
          objectives: protObj,
          steps: protSteps.split('\n').filter(Boolean),
          safety_notes: protSafety,
          is_shared: true,
        }),
      });
      setProtTitle('');
      setProtObj('');
      setProtSteps('');
      setStatusMsg('Laboratory protocol saved and public student share link generated!');
      loadAll();
    } catch (err: any) {
      setStatusMsg(err.message || 'Failed to save protocol.');
    }
  };

  const submitGrade = async (subId: number) => {
    const entry = gradeMap[subId] || { grade: 'A+', feedback: 'Observations and calculations verified.' };
    await apiFetch(`/teachers/submissions/${subId}/grade/`, {
      method: 'POST',
      body: JSON.stringify(entry),
    });
    setStatusMsg('Submission grade and feedback submitted successfully.');
    loadAll();
  };

  const viewStudents = async (classId: number) => {
    const data = await apiFetch<any[]>(`/teachers/classes/${classId}/students/`);
    setSelectedClassStudents(data || []);
    setActiveTab('students');
  };

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'classes', label: 'My Classes', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'create-class', label: 'Create Class', icon: <FolderPlus className="w-4 h-4" /> },
    { id: 'students', label: 'Student Management', icon: <Users className="w-4 h-4" /> },
    { id: 'assignments', label: 'Experiment Assignments', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'protocols', label: 'Protocol Management', icon: <FileCheck className="w-4 h-4" /> },
    { id: 'submissions', label: 'Student Submissions', icon: <GraduationCap className="w-4 h-4" />, badge: submissions.filter((s) => s.status !== 'graded').length },
    { id: 'grading', label: 'Grading', icon: <FileCheck className="w-4 h-4" /> },
    { id: 'shared', label: 'Shared Resources', icon: <Share2 className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-4 h-4" /> },
  ];

  return (
    <DashboardLayout
      title={navItems.find((n) => n.id === activeTab)?.label || 'Teacher Portal'}
      subtitle={`Faculty Workspace • ${user?.full_name || 'Dr. Arumugam Sundaram'}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      notificationCount={notifications.length}
      onBellClick={() => setActiveTab('notifications')}
    >
      <TeacherGridBackground />

      {/* Persistent Code Banner */}
      {createdCodeBanner && (
        <div className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-[#D9F8E8] to-[#EAF8F0] border border-[#0B8F68]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div>
            <span className="text-xs font-bold text-[#0B8F68] uppercase tracking-wider">New Class Created</span>
            <h4 className="font-heading font-extrabold text-base text-[#17212B]">{createdCodeBanner.name}</h4>
            <p className="text-xs text-[#64748B]">Share this code with students to allow direct enrollment:</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-4 py-2 rounded-xl bg-white border border-[#0B8F68] font-mono text-base font-extrabold text-[#0B8F68] tracking-widest shadow-sm">
              {createdCodeBanner.code}
            </span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(createdCodeBanner.code);
                setStatusMsg(`Enrollment Code "${createdCodeBanner.code}" copied to clipboard!`);
              }}
              className="p-2 rounded-xl bg-[#0B8F68] text-white hover:bg-[#087353] transition-colors"
              title="Copy enrollment code"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {statusMsg && (
        <div className="mb-4 p-3 rounded-xl bg-[#D9F8E8] border border-[#A7F3D0] text-[#0B8F68] text-xs font-semibold flex items-center justify-between">
          <span>{statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="text-[#0B8F68] hover:text-[#17212B] text-xs font-bold ml-2">×</button>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Active Classes</p>
              <p className="font-heading text-2xl font-extrabold text-[#0B8F68] mt-1">{classes.length}</p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Assignments</p>
              <p className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">{assignments.length}</p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Pending Grading</p>
              <p className="font-heading text-2xl font-extrabold text-[#F4B544] mt-1">
                {submissions.filter((s) => s.status !== 'graded').length}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Custom Protocols</p>
              <p className="font-heading text-2xl font-extrabold text-[#10B981] mt-1">{protocols.length}</p>
            </div>
          </div>

          <div className="aayvagam-card p-5 flex flex-wrap gap-3 items-center">
            <button onClick={() => setActiveTab('create-class')} className="btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-1.5 shadow-sm">
              <Plus className="w-4 h-4" /> Create Class
            </button>
            <button onClick={() => setActiveTab('assignments')} className="px-4 py-2.5 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68] text-sm font-semibold hover:bg-[#D9F8E8] transition-colors">
              Assign Experiment
            </button>
            <button onClick={() => setActiveTab('protocols')} className="px-4 py-2.5 rounded-xl border border-[#E2EAE5] bg-white text-sm font-semibold hover:bg-[#F0FAF4] transition-colors">
              Manage Protocols
            </button>
            <button onClick={() => setActiveTab('grading')} className="px-4 py-2.5 rounded-xl border border-[#E2EAE5] bg-white text-sm font-semibold hover:bg-[#F0FAF4] transition-colors">
              Evaluate Submissions
            </button>
          </div>

          <div className="aayvagam-card p-5 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-heading font-bold text-base text-[#17212B]">Recent Classrooms</h3>
              <button onClick={() => setActiveTab('classes')} className="text-xs font-semibold text-[#0B8F68] hover:underline">
                View All ({classes.length}) →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {classes.slice(0, 4).map((c) => (
                <div key={c.id} className="p-4 rounded-xl border border-[#E2EAE5] bg-[#F8FAF9] space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-[#0B8F68] uppercase">{c.subject_name}</span>
                      <h4 className="font-heading font-bold text-sm text-[#17212B]">{c.name}</h4>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#D9F8E8] text-[#0B8F68] font-mono text-xs font-bold">
                      {c.class_code}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] line-clamp-2">{c.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'classes' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-bold text-xl text-[#17212B]">Classrooms & Laboratories</h2>
            <button onClick={() => setActiveTab('create-class')} className="btn-primary px-3.5 py-2 text-xs flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> New Class
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {classes.map((c) => (
              <div key={c.id} className="aayvagam-card p-5 space-y-3 hover:border-[#0B8F68] transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#0B8F68]">{c.subject_name}</span>
                    <h3 className="font-heading font-bold text-lg text-[#17212B]">{c.name}</h3>
                  </div>
                  <div className="text-right">
                    <span className="px-3 py-1 rounded-full bg-[#D9F8E8] text-[#0B8F68] font-mono text-xs font-bold block">
                      Code: {c.class_code}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-[#64748B]">{c.description || 'Dedicated practical cohort for student experimentation.'}</p>
                <div className="text-xs text-[#64748B] flex flex-wrap justify-between gap-2 pt-2 border-t border-[#E2EAE5]">
                  <span>🕒 {c.schedule || 'Standard Lab Schedule'}</span>
                  <span>👥 {c.student_count || 0} Enrolled Students</span>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <button
                    type="button"
                    onClick={() => viewStudents(c.id)}
                    className="text-xs font-semibold text-[#0B8F68] hover:underline"
                  >
                    View Enrolled Students →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(c.class_code);
                      setStatusMsg(`Code "${c.class_code}" copied to clipboard!`);
                    }}
                    className="text-xs text-[#64748B] hover:text-[#0B8F68] inline-flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copy Code
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREATE CLASS WITH RICH OPTIONS */}
      {activeTab === 'create-class' && (
        <form onSubmit={createClass} className="aayvagam-card p-6 max-w-2xl space-y-5">
          <div>
            <h2 className="font-heading text-xl font-extrabold text-[#17212B]">Create New Practical Class</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Set up a laboratory course batch. Students can enroll directly using the generated class code.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#17212B] mb-1">Classroom / Batch Name *</label>
              <input
                required
                value={clsName}
                onChange={(e) => setClsName(e.target.value)}
                placeholder="e.g. B.Tech Biotechnology - Molecular Biology Lab (Batch A)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm focus:outline-none focus:border-[#0B8F68]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17212B] mb-1">Subject Specialization *</label>
              <select
                value={clsSubject}
                onChange={(e) => setClsSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] bg-white text-sm font-medium focus:outline-none focus:border-[#0B8F68]"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17212B] mb-1">Academic Year *</label>
              <select
                value={clsYear}
                onChange={(e) => setClsYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] bg-white text-sm font-medium focus:outline-none focus:border-[#0B8F68]"
              >
                <option value="2026-2027">2026-2027 (Current Academic Year)</option>
                <option value="2025-2026">2025-2026</option>
                <option value="2027-2028">2027-2028</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17212B] mb-1">Semester Level *</label>
              <select
                value={clsSemester}
                onChange={(e) => setClsSemester(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] bg-white text-sm font-medium focus:outline-none focus:border-[#0B8F68]"
              >
                <option value="Semester I">Semester I (UG)</option>
                <option value="Semester II">Semester II (UG)</option>
                <option value="Semester III">Semester III (UG)</option>
                <option value="Semester IV">Semester IV (UG)</option>
                <option value="Semester V">Semester V (UG)</option>
                <option value="Semester VI">Semester VI (UG)</option>
                <option value="Semester VII">Semester VII (UG Final Year)</option>
                <option value="Semester VIII">Semester VIII (UG Project)</option>
                <option value="Postgraduate PG">Postgraduate (M.Tech / M.Sc)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17212B] mb-1">Faculty In-Charge Email *</label>
              <input
                type="email"
                required
                value={clsEmail}
                onChange={(e) => setClsEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm focus:outline-none focus:border-[#0B8F68]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#17212B] mb-1">Lab Schedule & Timing</label>
            <input
              value={clsSchedule}
              onChange={(e) => setClsSchedule(e.target.value)}
              placeholder="e.g. Mon & Wed 10:00 AM - 12:30 PM"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE5] text-sm mb-2 focus:outline-none focus:border-[#0B8F68]"
            />
            {/* Quick-preset chips */}
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[11px] text-[#64748B]">Quick presets:</span>
              {[
                'Mon & Wed 10:00 AM - 12:30 PM',
                'Tue & Thu 02:00 PM - 04:30 PM',
                'Friday Full Lab 09:00 AM - 01:00 PM',
                'Saturday Practical 10:00 AM - 01:00 PM',
              ].map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setClsSchedule(slot)}
                  className="px-2 py-0.5 rounded-lg bg-[#F0FAF4] border border-[#D9F8E8] text-[11px] font-semibold text-[#0B8F68] hover:bg-[#D9F8E8] transition-colors"
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#17212B] mb-1">Course Description & Safety Prerequisite</label>
            <textarea
              rows={3}
              value={clsDesc}
              onChange={(e) => setClsDesc(e.target.value)}
              placeholder="Provide lab syllabus coverage, required safety gear (lab coat, goggles), and experiment prerequisites..."
              className="w-full px-3.5 py-2 rounded-xl border border-[#E2EAE5] text-sm focus:outline-none focus:border-[#0B8F68]"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" className="btn-primary px-6 py-2.5 text-sm font-semibold shadow-sm inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Create Class & Generate Code
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('classes')}
              className="px-4 py-2.5 rounded-xl border border-[#E2EAE5] text-sm text-[#64748B] hover:bg-[#F0FAF4]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {activeTab === 'students' && (
        <div className="aayvagam-card p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-heading font-bold text-base">Enrolled Students Roster</h2>
            <span className="text-xs font-semibold text-[#0B8F68]">{selectedClassStudents.length} Students Active</span>
          </div>
          {selectedClassStudents.length === 0 ? (
            <div className="p-8 text-center bg-[#F8FAF9] rounded-xl border border-[#E2EAE5] space-y-2">
              <p className="text-sm font-semibold text-[#17212B]">No class selected</p>
              <p className="text-xs text-[#64748B]">Click "View Enrolled Students" on any class in "My Classes" to inspect enrollment roster.</p>
              <button onClick={() => setActiveTab('classes')} className="btn-primary px-3.5 py-1.5 text-xs inline-block">
                Go to My Classes
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E2EAE5] text-left text-[#64748B]">
                    <th className="py-2.5">Student Name</th>
                    <th className="py-2.5">Email Address</th>
                    <th className="py-2.5">Roll / Identifier</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedClassStudents.map((st) => (
                    <tr key={st.id} className="border-b border-[#E2EAE5]/60 hover:bg-[#F8FAF9]">
                      <td className="py-2.5 font-semibold text-[#17212B]">{st.student_name}</td>
                      <td className="py-2.5 text-[#64748B]">{st.student_email}</td>
                      <td className="py-2.5 font-mono text-xs">{st.student_identifier || 'BT-2026'}</td>
                      <td className="py-2.5 text-right">
                        <span className="px-2 py-0.5 rounded-full bg-[#D9F8E8] text-[#0B8F68] text-[11px] font-bold">
                          Enrolled
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ASSIGN EXPERIMENT WITH PRESET TEMPLATES */}
      {activeTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={createAssignment} className="lg:col-span-5 aayvagam-card p-5 space-y-3.5">
            <div>
              <h3 className="font-heading font-bold text-base text-[#17212B]">Publish Experiment Assignment</h3>
              <p className="text-xs text-[#64748B]">Assign hands-on or virtual experiments to enrolled student cohorts.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Target Class *</label>
              <select
                value={asgClass}
                onChange={(e) => setAsgClass(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.class_code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Quick Experiment Template (Optional)</label>
              <select
                value={asgTemplate}
                onChange={(e) => handleTemplateSelect(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] bg-[#F8FAF9] text-xs font-semibold text-[#0B8F68]"
              >
                <option value="">-- Choose Standard Practical Experiment Template --</option>
                {STANDARD_EXPERIMENT_TEMPLATES.map((tmpl, idx) => (
                  <option key={idx} value={idx}>
                    {tmpl.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Experiment Title *</label>
              <input
                required
                value={asgTitle}
                onChange={(e) => setAsgTitle(e.target.value)}
                placeholder="e.g. Plasmid Isolation & EcoRI Restriction Digestion"
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Instructions & Deliverables *</label>
              <textarea
                required
                rows={3}
                value={asgInstr}
                onChange={(e) => setAsgInstr(e.target.value)}
                placeholder="Detail the procedure, expected gel bands, and required report format..."
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Submission Deadline *</label>
              <input
                required
                type="datetime-local"
                value={asgDeadline}
                onChange={(e) => setAsgDeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
            </div>

            <button type="submit" className="btn-primary w-full py-2.5 text-sm font-semibold shadow-sm">
              Publish Assignment
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-heading font-bold text-sm text-[#17212B]">Active Experiment Assignments ({assignments.length})</h3>
            </div>
            {assignments.length === 0 ? (
              <div className="aayvagam-card p-6 text-sm text-[#64748B]">No assignments published yet.</div>
            ) : (
              assignments.map((a) => (
                <div key={a.id} className="aayvagam-card p-4 space-y-1.5 hover:border-[#0B8F68] transition-colors">
                  <div className="flex justify-between items-center">
                    <h4 className="font-heading font-bold text-sm text-[#17212B]">{a.title}</h4>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#D9F8E8] text-[#0B8F68]">
                      {a.submissions_count || 0} Submissions
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B]">{a.instructions}</p>
                  <p className="text-[11px] text-[#64748B] pt-1">
                    Class: <strong className="text-[#17212B]">{a.classroom_name}</strong> • Due: {a.deadline ? new Date(a.deadline).toLocaleString() : 'Standard Term'}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PROTOCOL MANAGEMENT */}
      {(activeTab === 'protocols' || activeTab === 'shared') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={createProtocol} className="lg:col-span-5 aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Customize & Share Laboratory Protocol</h3>
            <input
              required
              value={protTitle}
              onChange={(e) => setProtTitle(e.target.value)}
              placeholder="Protocol Title (e.g. Agarose Gel Electrophoresis SOP)"
              className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={protClass}
                onChange={(e) => setProtClass(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
              >
                <option value="">General Biotech Lab</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                value={protVersion}
                onChange={(e) => setProtVersion(e.target.value)}
                placeholder="Version (e.g. 1.2)"
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
            </div>
            <input
              value={protObj}
              onChange={(e) => setProtObj(e.target.value)}
              placeholder="Experimental Objectives"
              className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
            />
            <textarea
              rows={4}
              value={protSteps}
              onChange={(e) => setProtSteps(e.target.value)}
              placeholder="Step-by-step protocol instructions (one step per line)..."
              className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
            />
            <input
              value={protSafety}
              onChange={(e) => setProtSafety(e.target.value)}
              placeholder="Safety Notes & PPE requirements"
              className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
            />
            <button type="submit" className="btn-primary w-full py-2.5 text-sm font-semibold shadow-sm">
              Save Version & Generate Share Link
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-heading font-bold text-sm text-[#17212B]">Standard Protocols & Share Links</h3>
            {protocols.map((p) => {
              const link = `${window.location.origin}/protocol/${p.share_token}`;
              return (
                <div key={p.id} className="aayvagam-card p-4 space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <h4 className="font-heading font-bold text-sm text-[#17212B]">
                      {p.title} (v{p.version})
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(link);
                        setStatusMsg('Share link copied to clipboard!');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D9F8E8] text-[#0B8F68] text-xs font-semibold hover:bg-[#A7F3D0] transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Share Link
                    </button>
                  </div>
                  <p className="text-xs text-[#64748B]">{p.objectives}</p>
                  <p className="text-[11px] text-[#0B8F68] font-mono break-all bg-[#F0FAF4] p-2 rounded-lg">
                    {link}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBMISSIONS & GRADING WITH LETTER GRADES */}
      {(activeTab === 'submissions' || activeTab === 'grading') && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-heading font-bold text-base text-[#17212B]">
              Student Practical Submissions ({submissions.length})
            </h3>
          </div>
          {submissions.length === 0 ? (
            <div className="aayvagam-card p-6 text-sm text-[#64748B]">No student submissions yet.</div>
          ) : (
            submissions.map((s) => (
              <div key={s.id} className="aayvagam-card p-5 space-y-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <h4 className="font-heading font-bold text-sm text-[#17212B]">{s.assignment_title}</h4>
                    <p className="text-xs text-[#64748B]">
                      Submitted by: <strong className="text-[#17212B]">{s.student_name}</strong> ({s.student_email})
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                    s.status === 'graded' ? 'bg-[#D9F8E8] text-[#0B8F68]' : 'bg-[#FEF9EC] text-[#B45309]'
                  }`}>
                    {s.status} {s.grade ? `• Grade: ${s.grade}` : ''}
                  </span>
                </div>
                <div className="bg-[#F8FAF9] p-3 rounded-xl border border-[#E2EAE5] text-sm text-[#17212B]">
                  <p className="text-[11px] font-bold text-[#64748B] uppercase mb-1">Student Experiment Observations:</p>
                  {s.report_text}
                </div>
                {/* Attached Document / Resource */}
                {(s.document_name || s.document_url) && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-50 border border-blue-200">
                    <span className="text-xs font-bold text-blue-800">📎 Attached:</span>
                    {s.document_url && s.document_url.startsWith('data:') ? (
                      <a
                        href={s.document_url}
                        download={s.document_name || 'document'}
                        className="text-xs text-blue-600 font-semibold underline hover:text-blue-800 truncate max-w-[200px]"
                      >
                        {s.document_name || 'Download File'}
                      </a>
                    ) : s.document_url ? (
                      <a
                        href={s.document_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 font-semibold underline hover:text-blue-800 truncate max-w-[200px]"
                      >
                        {s.document_name || s.document_url}
                      </a>
                    ) : (
                      <span className="text-xs text-[#64748B]">{s.document_name}</span>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 items-center pt-1">
                  <select
                    value={gradeMap[s.id]?.grade ?? (s.grade || 'A+')}
                    onChange={(e) =>
                      setGradeMap((m) => ({
                        ...m,
                        [s.id]: { grade: e.target.value, feedback: m[s.id]?.feedback ?? s.feedback },
                      }))
                    }
                    className="px-3 py-1.5 rounded-xl border border-[#E2EAE5] text-xs font-bold bg-white text-[#0B8F68]"
                  >
                    <option value="O">Grade O (Outstanding - 95%+)</option>
                    <option value="A+">Grade A+ (Excellent - 85-94%)</option>
                    <option value="A">Grade A (Very Good - 75-84%)</option>
                    <option value="B+">Grade B+ (Good - 65-74%)</option>
                    <option value="B">Grade B (Above Average - 55-64%)</option>
                    <option value="C">Grade C (Pass - 50-54%)</option>
                    <option value="Re-test">Re-test Required</option>
                  </select>
                  <input
                    placeholder="Enter academic feedback or comments..."
                    value={gradeMap[s.id]?.feedback ?? (s.feedback || '')}
                    onChange={(e) =>
                      setGradeMap((m) => ({
                        ...m,
                        [s.id]: { grade: m[s.id]?.grade ?? (s.grade || 'A+'), feedback: e.target.value },
                      }))
                    }
                    className="flex-1 px-3 py-1.5 rounded-xl border border-[#E2EAE5] text-xs min-w-[200px]"
                  />
                  <button
                    type="button"
                    onClick={() => submitGrade(s.id)}
                    className="btn-primary px-4 py-1.5 text-xs font-semibold"
                  >
                    Save Grade
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n.id} className="aayvagam-card p-4">
              <p className="font-heading font-bold text-sm text-[#17212B]">{n.title}</p>
              <p className="text-xs text-[#64748B] mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="aayvagam-card p-6 max-w-lg space-y-2 text-sm">
          <h2 className="font-heading text-xl font-extrabold text-[#17212B]">Faculty Profile</h2>
          <p><strong>Name:</strong> {user?.full_name || 'Dr. Arumugam Sundaram'}</p>
          <p><strong>Email:</strong> {user?.email || 'teacher@aayvagam.edu'}</p>
          <p><strong>Employee ID:</strong> {user?.identifier || 'FAC-BT-108'}</p>
          <p><strong>Department:</strong> {user?.department || 'Department of Biotechnology'}</p>
        </div>
      )}
    </DashboardLayout>
  );
};
