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

export const TeacherDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignments, setAssignments] = useState<ExperimentAssignment[]>([]);
  const [submissions, setSubmissions] = useState<ExperimentSubmission[]>([]);
  const [protocols, setProtocols] = useState<ProtocolItem[]>([]);
  const [notifications, setNotifications] = useState<LabNotification[]>([]);
  const [selectedClassStudents, setSelectedClassStudents] = useState<any[]>([]);
  const [statusMsg, setStatusMsg] = useState('');

  // Create Class form
  const [clsName, setClsName] = useState('');
  const [clsSubject, setClsSubject] = useState('');
  const [clsEmail, setClsEmail] = useState(user?.email || '');
  const [clsYear, setClsYear] = useState('2026-2027');
  const [clsSchedule, setClsSchedule] = useState('');
  const [clsDesc, setClsDesc] = useState('');

  // Assignment form
  const [asgClass, setAsgClass] = useState('');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgInstr, setAsgInstr] = useState('');
  const [asgDeadline, setAsgDeadline] = useState('');

  // Protocol form
  const [protTitle, setProtTitle] = useState('');
  const [protClass, setProtClass] = useState('');
  const [protVersion, setProtVersion] = useState('1.0');
  const [protObj, setProtObj] = useState('');
  const [protSteps, setProtSteps] = useState('');
  const [protSafety, setProtSafety] = useState('');

  // Grading state
  const [gradeMap, setGradeMap] = useState<Record<number, { grade: string; feedback: string }>>({});

  const loadAll = () => {
    apiFetch<Classroom[]>('/teachers/classes/').then((c) => {
      setClasses(c);
      if (c.length && !asgClass) setAsgClass(String(c[0].id));
    }).catch(() => {});
    apiFetch<Subject[]>('/learning/subjects/').then((s) => {
      setSubjects(s);
      if (s.length && !clsSubject) setClsSubject(String(s[0].id));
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
    await apiFetch('/teachers/classes/', {
      method: 'POST',
      body: JSON.stringify({
        name: clsName,
        subject: Number(clsSubject),
        teacher_email: clsEmail,
        academic_year: clsYear,
        schedule: clsSchedule,
        description: clsDesc,
      }),
    });
    setClsName('');
    setClsDesc('');
    setStatusMsg('Class created with unique enrollment code.');
    setActiveTab('classes');
    loadAll();
  };

  const createAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/teachers/assignments/', {
      method: 'POST',
      body: JSON.stringify({
        classroom: Number(asgClass),
        title: asgTitle,
        instructions: asgInstr,
        deadline: new Date(asgDeadline).toISOString(),
      }),
    });
    setAsgTitle('');
    setAsgInstr('');
    setStatusMsg('Experiment assignment published.');
    loadAll();
  };

  const createProtocol = async (e: React.FormEvent) => {
    e.preventDefault();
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
    setStatusMsg('Protocol saved and share link generated.');
    loadAll();
  };

  const submitGrade = async (subId: number) => {
    const entry = gradeMap[subId] || { grade: 'A', feedback: 'Well documented.' };
    await apiFetch(`/teachers/submissions/${subId}/grade/`, {
      method: 'POST',
      body: JSON.stringify(entry),
    });
    setStatusMsg('Submission graded.');
    loadAll();
  };

  const viewStudents = async (classId: number) => {
    const data = await apiFetch<any[]>(`/teachers/classes/${classId}/students/`);
    setSelectedClassStudents(data);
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
      subtitle={`Faculty Workspace • ${user?.full_name}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      notificationCount={notifications.length}
      onBellClick={() => setActiveTab('notifications')}
    >
      <TeacherGridBackground />
      {statusMsg && (
        <div className="mb-4 p-3 rounded-xl bg-[#D9F8E8] text-[#0B8F68] text-xs font-semibold">
          {statusMsg}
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

          <div className="aayvagam-card p-5 flex flex-wrap gap-3">
            <button onClick={() => setActiveTab('create-class')} className="btn-primary px-4 py-2.5 text-sm inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Create Class
            </button>
            <button onClick={() => setActiveTab('assignments')} className="px-4 py-2.5 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68] text-sm font-semibold">
              Assign Experiment
            </button>
            <button onClick={() => setActiveTab('protocols')} className="px-4 py-2.5 rounded-xl border border-[#E2EAE5] bg-white text-sm font-semibold">
              Manage Protocols
            </button>
          </div>
        </div>
      )}

      {activeTab === 'classes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {classes.map((c) => (
            <div key={c.id} className="aayvagam-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#0B8F68]">{c.subject_name}</span>
                  <h3 className="font-heading font-bold text-lg text-[#17212B]">{c.name}</h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#D9F8E8] text-[#0B8F68] text-xs font-bold">
                  Code: {c.class_code}
                </span>
              </div>
              <p className="text-xs text-[#64748B]">{c.description}</p>
              <div className="text-xs text-[#64748B] flex flex-wrap justify-between gap-2 pt-2 border-t border-[#E2EAE5]">
                <span>{c.schedule || c.academic_year}</span>
                <span>{c.student_count} Students</span>
              </div>
              <button
                type="button"
                onClick={() => viewStudents(c.id)}
                className="text-xs font-semibold text-[#0B8F68] hover:underline"
              >
                View Enrolled Students →
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'create-class' && (
        <form onSubmit={createClass} className="aayvagam-card p-6 max-w-2xl space-y-4">
          <h2 className="font-heading text-xl font-extrabold">Create New Class</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Class Name</label>
              <input required value={clsName} onChange={(e) => setClsName(e.target.value)} placeholder="e.g., B.Sc. Biotech Sem IV" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Subject</label>
              <select value={clsSubject} onChange={(e) => setClsSubject(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm">
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Teacher Email</label>
              <input type="email" required value={clsEmail} onChange={(e) => setClsEmail(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Academic Year</label>
              <input value={clsYear} onChange={(e) => setClsYear(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Schedule</label>
            <input value={clsSchedule} onChange={(e) => setClsSchedule(e.target.value)} placeholder="Mon/Wed 10:00 AM - 12:30 PM" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Description</label>
            <textarea rows={3} value={clsDesc} onChange={(e) => setClsDesc(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
          </div>
          <button type="submit" className="btn-primary px-5 py-2.5 text-sm">Create Class & Generate Code</button>
        </form>
      )}

      {activeTab === 'students' && (
        <div className="aayvagam-card p-5 space-y-4">
          <h2 className="font-heading font-bold text-base">Enrolled Students</h2>
          {selectedClassStudents.length === 0 ? (
            <p className="text-sm text-[#64748B]">Select a class from "My Classes" to inspect enrolled students.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E2EAE5] text-left text-[#64748B]">
                    <th className="py-2">Name</th>
                    <th className="py-2">Email</th>
                    <th className="py-2">ID</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedClassStudents.map((st) => (
                    <tr key={st.id} className="border-b border-[#E2EAE5]/60">
                      <td className="py-2 font-medium">{st.student_name}</td>
                      <td className="py-2 text-[#64748B]">{st.student_email}</td>
                      <td className="py-2">{st.student_identifier || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={createAssignment} className="lg:col-span-5 aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base">Assign Experiment</h3>
            <select value={asgClass} onChange={(e) => setAsgClass(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm">
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input required value={asgTitle} onChange={(e) => setAsgTitle(e.target.value)} placeholder="Experiment Title" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <textarea required rows={3} value={asgInstr} onChange={(e) => setAsgInstr(e.target.value)} placeholder="Instructions & deliverables" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <input required type="datetime-local" value={asgDeadline} onChange={(e) => setAsgDeadline(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <button type="submit" className="btn-primary w-full py-2.5 text-sm">Publish Assignment</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {assignments.map((a) => (
              <div key={a.id} className="aayvagam-card p-4 space-y-1.5">
                <div className="flex justify-between items-center">
                  <h4 className="font-heading font-bold text-sm">{a.title}</h4>
                  <span className="text-xs font-semibold text-[#0B8F68]">{a.submissions_count} Submissions</span>
                </div>
                <p className="text-xs text-[#64748B]">{a.instructions}</p>
                <p className="text-[11px] text-[#64748B]">Class: {a.classroom_name} • Due: {new Date(a.deadline).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {(activeTab === 'protocols' || activeTab === 'shared') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={createProtocol} className="lg:col-span-5 aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base">Customize & Share Protocol</h3>
            <input required value={protTitle} onChange={(e) => setProtTitle(e.target.value)} placeholder="Protocol Title" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={protClass} onChange={(e) => setProtClass(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm">
                <option value="">General Lab</option>
                {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input value={protVersion} onChange={(e) => setProtVersion(e.target.value)} placeholder="Version (e.g. 1.1)" className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            <input value={protObj} onChange={(e) => setProtObj(e.target.value)} placeholder="Objectives" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <textarea rows={4} value={protSteps} onChange={(e) => setProtSteps(e.target.value)} placeholder="Protocol steps (one per line)" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <input value={protSafety} onChange={(e) => setProtSafety(e.target.value)} placeholder="Safety Notes" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <button type="submit" className="btn-primary w-full py-2.5 text-sm">Save Version & Generate Link</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {protocols.map((p) => {
              const link = `${window.location.origin}/protocol/${p.share_token}`;
              return (
                <div key={p.id} className="aayvagam-card p-4 space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <h4 className="font-heading font-bold text-sm">{p.title} (v{p.version})</h4>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(link);
                        setStatusMsg('Share link copied to clipboard!');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D9F8E8] text-[#0B8F68] text-xs font-semibold"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy Share Link
                    </button>
                  </div>
                  <p className="text-xs text-[#64748B]">{p.objectives}</p>
                  <p className="text-[11px] text-[#0B8F68] break-all">{link}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(activeTab === 'submissions' || activeTab === 'grading') && (
        <div className="space-y-4">
          {submissions.length === 0 ? (
            <div className="aayvagam-card p-6 text-sm text-[#64748B]">No student submissions yet.</div>
          ) : (
            submissions.map((s) => (
              <div key={s.id} className="aayvagam-card p-5 space-y-3">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <h4 className="font-heading font-bold text-sm">{s.assignment_title}</h4>
                    <p className="text-xs text-[#64748B]">
                      {s.student_name} ({s.student_email})
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F0FAF4] text-[#0B8F68] text-xs font-bold capitalize">
                    {s.status} {s.grade ? `• Grade: ${s.grade}` : ''}
                  </span>
                </div>
                <p className="text-sm bg-[#F0FAF4] p-3 rounded-xl">{s.report_text}</p>
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    placeholder="Grade (e.g. A+)"
                    value={gradeMap[s.id]?.grade ?? s.grade}
                    onChange={(e) =>
                      setGradeMap((m) => ({
                        ...m,
                        [s.id]: { grade: e.target.value, feedback: m[s.id]?.feedback ?? s.feedback },
                      }))
                    }
                    className="px-3 py-1.5 rounded-xl border border-[#E2EAE5] text-xs w-28"
                  />
                  <input
                    placeholder="Feedback..."
                    value={gradeMap[s.id]?.feedback ?? s.feedback}
                    onChange={(e) =>
                      setGradeMap((m) => ({
                        ...m,
                        [s.id]: { grade: m[s.id]?.grade ?? s.grade, feedback: e.target.value },
                      }))
                    }
                    className="flex-1 px-3 py-1.5 rounded-xl border border-[#E2EAE5] text-xs min-w-[180px]"
                  />
                  <button
                    type="button"
                    onClick={() => submitGrade(s.id)}
                    className="btn-primary px-4 py-1.5 text-xs"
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
              <p className="font-heading font-bold text-sm">{n.title}</p>
              <p className="text-xs text-[#64748B] mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="aayvagam-card p-6 max-w-lg space-y-2 text-sm">
          <h2 className="font-heading text-xl font-extrabold">Faculty Profile</h2>
          <p><strong>Name:</strong> {user?.full_name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Employee ID:</strong> {user?.identifier || 'Not set'}</p>
          <p><strong>Department:</strong> {user?.department}</p>
        </div>
      )}
    </DashboardLayout>
  );
};
