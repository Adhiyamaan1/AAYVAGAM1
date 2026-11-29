import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  BookMarked,
  Calculator,
  Dna,
  HelpCircle,
  LayoutDashboard,
  Microscope,
  PlayCircle,
  User as UserIcon,
  ClipboardCheck,
} from 'lucide-react';
import { DashboardLayout, type NavItem } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { LearningResourcesPanel } from '../components/student/LearningResourcesPanel';
import { EquipmentLearningPanel } from '../components/student/EquipmentLearningPanel';
import { ScientificCalculators } from '../components/student/ScientificCalculators';
import { PracticeZonePanel } from '../components/student/PracticeZonePanel';
// @ts-ignore
import { ScientificDictionaryPage } from './ScientificDictionaryPage';
// @ts-ignore
import { TechniqueAnimationsPage } from './TechniqueAnimationsPage';
// @ts-ignore
import { VirtualLabPage } from './VirtualLabPage';
import { StudentCellularBackground } from '../components/effects/StudentCellularBackground';
import type { Classroom, ExperimentAssignment, LabNotification, QuizAttempt } from '../types';

export const StudentDashboard: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [assignments, setAssignments] = useState<ExperimentAssignment[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [notifications, setNotifications] = useState<LabNotification[]>([]);

  // Join class & Submit assignment
  const [joinCode, setJoinCode] = useState('');
  const [joinMsg, setJoinMsg] = useState('');
  const [submitAssignmentId, setSubmitAssignmentId] = useState<number | null>(null);
  const [reportText, setReportText] = useState('');
  const [docFile, setDocFile] = useState<{ name: string; data: string } | null>(null);
  const [docUrl, setDocUrl] = useState('');
  const [submitMsg, setSubmitMsg] = useState('');

  // Profile edit
  const [bio, setBio] = useState(user?.bio || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileMsg, setProfileMsg] = useState('');

  const loadOverview = () => {
    apiFetch<Classroom[]>('/teachers/classes/').then(setClasses).catch(() => {});
    apiFetch<ExperimentAssignment[]>('/teachers/assignments/').then(setAssignments).catch(() => {});
    apiFetch<QuizAttempt[]>('/practice/attempts/').then(setAttempts).catch(() => {});
    apiFetch<LabNotification[]>('/technicians/notifications/').then(setNotifications).catch(() => {});
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinMsg('');
    try {
      await apiFetch('/teachers/classes/join/', {
        method: 'POST',
        body: JSON.stringify({ class_code: joinCode }),
      });
      setJoinCode('');
      setJoinMsg('Enrolled in class successfully!');
      loadOverview();
    } catch (err: any) {
      setJoinMsg(err.message);
    }
  };

  const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDocFile({ name: file.name, data: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitAssignmentId) return;
    try {
      const docPayload = docFile
        ? { document_name: docFile.name, document_url: docFile.data }
        : docUrl
        ? { document_name: docUrl.split('/').pop() || 'document', document_url: docUrl }
        : {};
      await apiFetch('/teachers/submissions/', {
        method: 'POST',
        body: JSON.stringify({ assignment: submitAssignmentId, report_text: reportText, ...docPayload }),
      });
      setSubmitMsg('Experiment report submitted!');
      setSubmitAssignmentId(null);
      setReportText('');
      setDocFile(null);
      setDocUrl('');
      loadOverview();
    } catch (err: any) {
      setSubmitMsg(err.message);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/auth/profile/', {
      method: 'PATCH',
      body: JSON.stringify({ bio, phone }),
    });
    await refreshProfile();
    setProfileMsg('Profile updated.');
  };

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'learning', label: 'Learning Resources', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'equipment', label: 'Equipment Learning', icon: <Microscope className="w-4 h-4" /> },
    { id: 'tools', label: 'Lab Tools', icon: <Calculator className="w-4 h-4" /> },
    { id: 'practice', label: 'Practice Zone', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'dictionary', label: 'Scientific Dictionary', icon: <BookMarked className="w-4 h-4" /> },
    { id: 'techniques', label: 'Technique Animations', icon: <PlayCircle className="w-4 h-4" /> },
    { id: 'virtual-lab', label: 'Virtual Laboratory', icon: <Dna className="w-4 h-4" /> },
    { id: 'profile', label: 'My Profile', icon: <UserIcon className="w-4 h-4" /> },
  ];

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <DashboardLayout
      title={navItems.find((n) => n.id === activeTab)?.label || 'Student Dashboard'}
      subtitle={`Welcome back, ${user?.full_name} • ${user?.department}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      notificationCount={unreadCount}
      onBellClick={() => setActiveTab('dashboard')}
    >
      {/* Microscopic Cellular Background */}
      <StudentCellularBackground />
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Enrolled Classes</p>
              <p className="font-heading text-2xl font-extrabold text-[#0B8F68] mt-1">{classes.length}</p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Assigned Experiments</p>
              <p className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">{assignments.length}</p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Quizzes Completed</p>
              <p className="font-heading text-2xl font-extrabold text-[#10B981] mt-1">{attempts.length}</p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Notifications</p>
              <p className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">{notifications.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              <div className="aayvagam-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-heading font-bold text-base text-[#17212B] flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-[#0B8F68]" /> Assigned Experiments
                  </h2>
                  <form onSubmit={handleJoinClass} className="flex gap-2">
                    <input
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value)}
                      placeholder="Class code (e.g. BT2026MB)"
                      className="px-3 py-1.5 rounded-xl border border-[#E2EAE5] text-xs"
                    />
                    <button type="submit" className="btn-primary px-3 py-1.5 text-xs">
                      Join Class
                    </button>
                  </form>
                </div>
                {joinMsg && <p className="text-xs text-[#0B8F68] font-medium">{joinMsg}</p>}
                {submitMsg && <p className="text-xs text-[#16A36A] font-medium">{submitMsg}</p>}

                {assignments.length === 0 ? (
                  <p className="text-sm text-[#64748B]">No experiment assignments yet. Join a class using your teacher's class code.</p>
                ) : (
                  <div className="space-y-3">
                    {assignments.map((a) => (
                      <div key={a.id} className="aayvagam-soft-card p-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-heading font-bold text-sm text-[#17212B]">{a.title}</h3>
                          <span className="text-xs font-semibold text-[#0B8F68]">{a.classroom_name}</span>
                        </div>
                        <p className="text-xs text-[#64748B]">{a.instructions}</p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-[#64748B]">
                            Due: {new Date(a.deadline).toLocaleDateString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSubmitAssignmentId(a.id)}
                            className="text-xs font-semibold text-[#0B8F68] hover:underline"
                          >
                            Submit Report →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {submitAssignmentId && (
                  <form onSubmit={handleSubmitAssignment} className="p-4 rounded-xl border border-[#0B8F68] bg-white space-y-3">
                    <h4 className="font-heading font-bold text-sm">Submit Experiment Report</h4>
                    <textarea
                      required
                      rows={3}
                      value={reportText}
                      onChange={(e) => setReportText(e.target.value)}
                      placeholder="Enter observations, band sizes, CFU/mL calculations, and conclusion..."
                      className="w-full p-3 rounded-xl border border-[#E2EAE5] text-sm"
                    />
                    {/* Document / Resource Attachment */}
                    <div className="space-y-2 p-3 rounded-xl bg-[#F8FAF9] border border-[#E2EAE5]">
                      <p className="text-xs font-bold text-[#17212B]">📎 Attach Document / Resource (optional)</p>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.csv,.txt"
                        onChange={handleDocFileChange}
                        className="block w-full text-xs text-[#64748B] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#D9F8E8] file:text-[#0B8F68] hover:file:bg-[#A7F3D0]"
                      />
                      {docFile && (
                        <p className="text-[11px] text-[#0B8F68] font-semibold">✅ {docFile.name} attached</p>
                      )}
                      <div className="flex items-center gap-2 text-xs text-[#64748B]">
                        <span>or paste URL:</span>
                        <input
                          type="url"
                          value={docUrl}
                          onChange={(e) => setDocUrl(e.target.value)}
                          placeholder="https://drive.google.com/..."
                          className="flex-1 px-2 py-1 rounded-lg border border-[#E2EAE5] text-xs"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="btn-primary px-4 py-2 text-xs">Submit</button>
                      <button type="button" onClick={() => { setSubmitAssignmentId(null); setDocFile(null); setDocUrl(''); }} className="px-3 py-2 text-xs border border-[#E2EAE5] rounded-xl">Cancel</button>
                    </div>
                  </form>
                )}

                {/* Enrolled Classes List */}
                <div className="pt-4 border-t border-[#E2EAE5] space-y-2">
                  <div className="flex justify-between items-center">
                    <h3 className="font-heading font-bold text-sm text-[#17212B]">My Enrolled Cohorts & Labs</h3>
                    <span className="text-xs text-[#0B8F68] font-bold">{classes.length} Active</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {classes.map((c) => (
                      <div key={c.id} className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E2EAE5] text-xs space-y-1">
                        <div className="flex justify-between items-start gap-1">
                          <span className="font-bold text-[#17212B] line-clamp-1">{c.name}</span>
                          <span className="font-mono text-[10px] bg-[#D9F8E8] text-[#0B8F68] px-1.5 py-0.5 rounded font-bold shrink-0">{c.class_code}</span>
                        </div>
                        <p className="text-[#64748B] text-[11px]">{c.subject_name} • {c.teacher_name}</p>
                        <p className="text-[#64748B] text-[10px]">🕒 {c.schedule || 'Regular Practical Session'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="aayvagam-card p-5 space-y-3">
                <h2 className="font-heading font-bold text-base text-[#17212B]">Quick Access</h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    ['virtual-lab', '3D DNA & Lab'],
                    ['tools', 'Calculators'],
                    ['learning', '6 Subjects'],
                    ['practice', 'Viva & Quiz'],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className="p-3 rounded-xl bg-[#F0FAF4] border border-[#D9F8E8] text-left text-xs font-bold text-[#0B8F68] hover:bg-[#D9F8E8]"
                    >
                      {label} →
                    </button>
                  ))}
                </div>
              </div>

              <div className="aayvagam-card p-5 space-y-3">
                <h2 className="font-heading font-bold text-base text-[#17212B]">Notifications</h2>
                {notifications.slice(0, 4).map((n) => (
                  <div key={n.id} className="p-3 rounded-xl bg-[#F0FAF4] border border-[#D9F8E8]">
                    <p className="text-xs font-bold text-[#17212B]">{n.title}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'learning' && <LearningResourcesPanel />}
      {activeTab === 'equipment' && <EquipmentLearningPanel />}
      {activeTab === 'tools' && <ScientificCalculators />}
      {activeTab === 'practice' && <PracticeZonePanel />}
      {activeTab === 'dictionary' && <ScientificDictionaryPage />}
      {activeTab === 'techniques' && <TechniqueAnimationsPage />}
      {activeTab === 'virtual-lab' && <VirtualLabPage />}

      {activeTab === 'profile' && (
        <div className="aayvagam-card p-6 max-w-xl space-y-4">
          <h2 className="font-heading text-xl font-extrabold text-[#17212B]">Student Profile</h2>
          <div className="text-sm space-y-1 text-[#64748B]">
            <p><strong className="text-[#17212B]">Name:</strong> {user?.full_name}</p>
            <p><strong className="text-[#17212B]">Email:</strong> {user?.email}</p>
            <p><strong className="text-[#17212B]">ID:</strong> {user?.identifier || 'Not set'}</p>
          </div>
          <form onSubmit={handleSaveProfile} className="space-y-3 pt-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Academic Bio</label>
              <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            {profileMsg && <p className="text-xs font-semibold text-[#16A36A]">{profileMsg}</p>}
            <button type="submit" className="btn-primary px-5 py-2.5 text-sm">Save Profile</button>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};
