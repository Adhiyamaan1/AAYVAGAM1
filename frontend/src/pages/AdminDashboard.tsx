import React, { useEffect, useState } from 'react';
import { Activity, Bell, Globe, LayoutDashboard, Plus, ShieldCheck, Users } from 'lucide-react';
import { DashboardLayout, type NavItem } from '../components/DashboardLayout';
import { TeacherGridBackground } from '../components/effects/TeacherGridBackground';
import { apiFetch } from '../lib/api';
import type { CoreTeamMember, SiteSetting, User } from '../types';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [team, setTeam] = useState<CoreTeamMember[]>([]);
  const [site, setSite] = useState<SiteSetting>({
    college_name: '',
    department_name: '',
    about_text: '',
    contact_email: '',
    contact_phone: '',
    address: '',
  });
  const [logs, setLogs] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // New team member
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tBio, setTBio] = useState('');

  // New announcement
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [annCategory, setAnnCategory] = useState('general');
  const [annTarget, setAnnTarget] = useState('all');

  const loadAll = () => {
    apiFetch('/admin/stats/').then(setStats).catch(() => {});
    apiFetch<User[]>('/admin/users/').then(setUsers).catch(() => {});
    apiFetch<CoreTeamMember[]>('/admin/team/').then(setTeam).catch(() => {});
    apiFetch<SiteSetting>('/admin/site-settings/').then(setSite).catch(() => {});
    apiFetch<any[]>('/admin/audit-logs/').then(setLogs).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleActive = async (u: User) => {
    await apiFetch(`/admin/users/${u.id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: !u.is_active }),
    });
    setMsg(`Account status updated for ${u.email}`);
    loadAll();
  };

  const addTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/team/', {
      method: 'POST',
      body: JSON.stringify({ name: tName, role: tRole, bio: tBio, is_active: true }),
    });
    setTName('');
    setTRole('');
    setTBio('');
    setMsg('Core team member added to homepage directory.');
    loadAll();
  };

  const deleteTeamMember = async (id: number) => {
    await apiFetch(`/admin/team/${id}/`, { method: 'DELETE' });
    setMsg('Team member removed.');
    loadAll();
  };

  const saveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/site-settings/', {
      method: 'PUT',
      body: JSON.stringify(site),
    });
    setMsg('Homepage information and contact settings updated.');
  };

  const postAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/technicians/notifications/', {
      method: 'POST',
      body: JSON.stringify({
        title: annTitle,
        message: annMsg,
        category: annCategory,
        target_role: annTarget,
      }),
    });
    setAnnTitle('');
    setAnnMsg('');
    setMsg(`Announcement dispatched to ${annTarget === 'all' ? 'all users' : annTarget + 's'}.`);
  };

  const filteredUsers = users.filter((u) => roleFilter === 'all' || u.role === roleFilter);

  const navItems: NavItem[] = [
    { id: 'overview', label: 'System Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'users', label: 'User Accounts', icon: <Users className="w-4 h-4" /> },
    { id: 'homepage', label: 'Homepage & Team', icon: <Globe className="w-4 h-4" /> },
    { id: 'announcements', label: 'Announcements', icon: <Bell className="w-4 h-4" /> },
    { id: 'audit', label: 'Audit Logs', icon: <Activity className="w-4 h-4" /> },
  ];

  return (
    <DashboardLayout
      title="Administration Console"
      subtitle="AAYVAGAM Platform Governance & Institutional Content Management"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      <TeacherGridBackground />
      {msg && (
        <div className="mb-4 p-3 rounded-xl bg-[#D9F8E8] border border-[#A7F3D0] text-[#0B8F68] text-xs font-semibold flex items-center justify-between">
          <span>{msg}</span>
          <button onClick={() => setMsg('')} className="text-[#0B8F68] hover:text-[#17212B] text-xs font-bold ml-2">×</button>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Platform Users</p>
              <p className="font-heading text-2xl font-extrabold text-[#0B8F68] mt-1">
                {stats?.total_users || users.length || 4}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Classrooms Active</p>
              <p className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
                {stats?.total_classes || 2}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Instruments Tracked</p>
              <p className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
                {stats?.total_equipment || 6}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">System Availability</p>
              <p className="font-heading text-2xl font-extrabold text-[#10B981] mt-1">
                {stats?.active_rate ? `${stats.active_rate}%` : '99.9%'}
              </p>
            </div>
          </div>

          <div className="aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Administrative Quick Actions</h3>
            <div className="flex flex-wrap gap-2.5">
              <button onClick={() => setActiveTab('users')} className="btn-primary px-4 py-2 text-xs">
                Manage User Accounts
              </button>
              <button onClick={() => setActiveTab('announcements')} className="px-4 py-2 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68] text-xs font-bold">
                Broadcast Announcement
              </button>
              <button onClick={() => setActiveTab('homepage')} className="px-4 py-2 rounded-xl border border-[#E2EAE5] bg-white text-xs font-bold">
                Edit Institutional Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="aayvagam-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">User Directory & Access Control</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#64748B]">Filter by Role:</span>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#E2EAE5] bg-white text-xs font-semibold"
              >
                <option value="all">All Roles ({users.length})</option>
                <option value="student">Students</option>
                <option value="teacher">Faculty / Teachers</option>
                <option value="technician">Lab Technicians</option>
                <option value="admin">Administrators</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2EAE5] text-left text-[#64748B]">
                  <th className="py-2.5 pr-3">User Name</th>
                  <th className="py-2.5 pr-3">Email Address</th>
                  <th className="py-2.5 pr-3">Assigned Role</th>
                  <th className="py-2.5 pr-3">Department</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="border-b border-[#E2EAE5]/60 hover:bg-[#F8FAF9]">
                    <td className="py-2.5 pr-3 font-semibold text-[#17212B]">{u.full_name}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{u.email}</td>
                    <td className="py-2.5 pr-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#D9F8E8] text-[#0B8F68] font-semibold text-xs capitalize">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-[#64748B] text-xs">{u.department}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleActive(u)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                          u.is_active
                            ? 'bg-[#FEF2F2] text-[#EF4444] hover:bg-[#FECACA]'
                            : 'bg-[#D9F8E8] text-[#0B8F68] hover:bg-[#A7F3D0]'
                        }`}
                      >
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'homepage' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={saveSiteSettings} className="aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Institution & Department Profile</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">College / Institute Name</label>
              <input
                value={site.college_name}
                onChange={(e) => setSite({ ...site, college_name: e.target.value })}
                placeholder="AAYVAGAM Institute of Biotechnology"
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Official Contact Email</label>
              <input
                value={site.contact_email}
                onChange={(e) => setSite({ ...site, contact_email: e.target.value })}
                placeholder="contact@aayvagam.edu"
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Department Overview / Mission</label>
              <textarea
                rows={4}
                value={site.about_text}
                onChange={(e) => setSite({ ...site, about_text: e.target.value })}
                placeholder="AAYVAGAM provides virtual laboratory simulation, digital dictionary, and LMS..."
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
            </div>
            <button type="submit" className="btn-primary px-5 py-2 text-sm font-semibold">
              Save Institutional Settings
            </button>
          </form>

          <div className="aayvagam-card p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Department Core Team Directory</h3>
            <form onSubmit={addTeamMember} className="space-y-2.5">
              <input
                required
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                placeholder="Faculty Name (e.g. Dr. K. Meenakshi)"
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
              <input
                required
                value={tRole}
                onChange={(e) => setTRole(e.target.value)}
                placeholder="Role / Title (e.g. Professor & Head of Genetics)"
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
              <input
                value={tBio}
                onChange={(e) => setTBio(e.target.value)}
                placeholder="Academic Specialization Bio"
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
              <button type="submit" className="btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Add Faculty Member
              </button>
            </form>
            <div className="space-y-2 pt-2">
              {team.map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E2EAE5] flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-[#17212B]">{m.name}</p>
                    <p className="text-[#0B8F68] font-medium">{m.role}</p>
                    {m.bio && <p className="text-[#64748B] text-[11px] mt-0.5">{m.bio}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteTeamMember(m.id)}
                    className="text-[#EF4444] hover:underline font-semibold ml-2 shrink-0"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'announcements' && (
        <form onSubmit={postAnnouncement} className="aayvagam-card p-6 max-w-xl space-y-4">
          <div>
            <h3 className="font-heading font-bold text-base text-[#17212B]">Publish Platform Announcement</h3>
            <p className="text-xs text-[#64748B]">Dispatches notification alerts across student, faculty, and technician portals.</p>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Target Portal Audience *</label>
            <select
              value={annTarget}
              onChange={(e) => setAnnTarget(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
            >
              <option value="all">All Portals (Students, Teachers & Technicians)</option>
              <option value="student">Students Only</option>
              <option value="teacher">Teachers & Faculty Only</option>
              <option value="technician">Lab Technicians Only</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Announcement Category *</label>
            <select
              value={annCategory}
              onChange={(e) => setAnnCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
            >
              <option value="general">General Academic Notice</option>
              <option value="safety">Urgent Lab Safety & Biosafety Alert</option>
              <option value="maintenance">Instrument Calibration / Maintenance Downtime</option>
              <option value="exam">Practical Examination & Viva Schedule</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Notice Headline *</label>
            <input
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="e.g. Schedule for Semester IV Molecular Biology Practicals"
              className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Detailed Message *</label>
            <textarea
              required
              rows={3}
              value={annMsg}
              onChange={(e) => setAnnMsg(e.target.value)}
              placeholder="Enter message details, dates, and instructions..."
              className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
            />
          </div>
          <button type="submit" className="btn-primary px-6 py-2.5 text-sm font-semibold shadow-sm">
            Publish Announcement
          </button>
        </form>
      )}

      {activeTab === 'audit' && (
        <div className="aayvagam-card p-5 space-y-2">
          <h3 className="font-heading font-bold text-base flex items-center gap-2 text-[#17212B]">
            <ShieldCheck className="w-4 h-4 text-[#0B8F68]" /> Recent Administrative & Compliance Audit Logs
          </h3>
          {logs.map((l) => (
            <div key={l.id} className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E2EAE5] text-xs flex justify-between items-center gap-2">
              <span><strong>{l.action}</strong> {l.target_model ? `(${l.target_model})` : ''} {l.details ? `— ${l.details}` : ''}</span>
              <span className="text-[#64748B] shrink-0 font-mono text-[11px]">{l.actor_email || 'System Admin'} • {l.timestamp ? new Date(l.timestamp).toLocaleTimeString() : 'Now'}</span>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
