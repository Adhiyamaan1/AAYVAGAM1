import React, { useEffect, useState } from 'react';
import { Activity, Bell, Globe, LayoutDashboard, ShieldCheck, Users } from 'lucide-react';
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

  // New team member
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tBio, setTBio] = useState('');

  // New announcement
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');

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
    setMsg(`Updated ${u.email}`);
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
    setMsg('Core team member added to homepage.');
    loadAll();
  };

  const deleteTeamMember = async (id: number) => {
    await apiFetch(`/admin/team/${id}/`, { method: 'DELETE' });
    loadAll();
  };

  const saveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/site-settings/', {
      method: 'PUT',
      body: JSON.stringify(site),
    });
    setMsg('Homepage settings updated.');
  };

  const postAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/technicians/notifications/', {
      method: 'POST',
      body: JSON.stringify({
        title: annTitle,
        message: annMsg,
        category: 'announcement',
        target_role: 'all',
      }),
    });
    setAnnTitle('');
    setAnnMsg('');
    setMsg('Announcement published to all portals.');
  };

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
      subtitle="AAYVAGAM Platform Governance & Content Management"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      <TeacherGridBackground />
      {msg && (
        <div className="mb-4 p-3 rounded-xl bg-[#D9F8E8] text-[#0B8F68] text-xs font-semibold">
          {msg}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Students Enrolled</p>
              <p className="font-heading text-2xl font-extrabold text-[#0B8F68] mt-1">
                {stats?.users_by_role?.student ?? users.filter(u => u.role === 'student').length}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Faculty / Teachers</p>
              <p className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
                {stats?.users_by_role?.teacher ?? users.filter(u => u.role === 'teacher').length}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Lab Technicians</p>
              <p className="font-heading text-2xl font-extrabold text-[#10B981] mt-1">
                {stats?.users_by_role?.technician ?? users.filter(u => u.role === 'technician').length}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Equipment & Terms</p>
              <p className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
                {stats?.equipment ?? 6} / {stats?.dictionary_terms ?? 8}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="aayvagam-card p-5 space-y-3">
              <h3 className="font-heading font-bold text-base text-[#17212B]">Quick Management Actions</h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className="p-3.5 rounded-xl bg-[#F0FAF4] border border-[#D9F8E8] text-left text-xs font-bold text-[#0B8F68] hover:bg-[#D9F8E8]"
                >
                  Manage Users ({users.length}) →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('homepage')}
                  className="p-3.5 rounded-xl bg-[#F0FAF4] border border-[#D9F8E8] text-left text-xs font-bold text-[#0B8F68] hover:bg-[#D9F8E8]"
                >
                  Homepage & Team ({team.length}) →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('announcements')}
                  className="p-3.5 rounded-xl bg-[#F0FAF4] border border-[#D9F8E8] text-left text-xs font-bold text-[#0B8F68] hover:bg-[#D9F8E8]"
                >
                  Announcements →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('audit')}
                  className="p-3.5 rounded-xl bg-[#F0FAF4] border border-[#D9F8E8] text-left text-xs font-bold text-[#0B8F68] hover:bg-[#D9F8E8]"
                >
                  Audit Logs ({logs.length}) →
                </button>
              </div>
            </div>

            <div className="aayvagam-card p-5 space-y-3">
              <h3 className="font-heading font-bold text-base text-[#17212B]">System Health & Governance</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between p-2.5 rounded-lg bg-[#F0FAF4]">
                  <span className="text-[#64748B]">Database Status</span>
                  <span className="font-bold text-[#16A36A]">Operational (Active)</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-[#F0FAF4]">
                  <span className="text-[#64748B]">Authentication Mechanism</span>
                  <span className="font-bold text-[#0B8F68]">JWT + Multi-Backend (Active)</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-[#F0FAF4]">
                  <span className="text-[#64748B]">Role-Based Access Control</span>
                  <span className="font-bold text-[#16A36A]">Enforced</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="aayvagam-card p-5 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E2EAE5] text-left text-[#64748B]">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[#E2EAE5]/60">
                  <td className="py-2.5 pr-3 font-medium">{u.full_name}</td>
                  <td className="py-2.5 pr-3 text-[#64748B]">{u.email}</td>
                  <td className="py-2.5 pr-3 capitalize font-semibold text-[#0B8F68]">{u.role}</td>
                  <td className="py-2.5 pr-3">{u.is_active ? 'Active' : 'Inactive'}</td>
                  <td className="py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleActive(u)}
                      className="px-3 py-1 rounded-lg border border-[#E2EAE5] text-xs font-semibold hover:bg-[#F0FAF4]"
                    >
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'homepage' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={saveSiteSettings} className="aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base">Department & Contact Info</h3>
            <input value={site.college_name} onChange={(e) => setSite({ ...site, college_name: e.target.value })} placeholder="College / Dept" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <input value={site.contact_email} onChange={(e) => setSite({ ...site, contact_email: e.target.value })} placeholder="Contact Email" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <textarea rows={3} value={site.about_text} onChange={(e) => setSite({ ...site, about_text: e.target.value })} placeholder="About AAYVAGAM" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <button type="submit" className="btn-primary px-4 py-2 text-sm">Save Site Settings</button>
          </form>

          <div className="aayvagam-card p-5 space-y-4">
            <h3 className="font-heading font-bold text-base">Core Team Members</h3>
            <form onSubmit={addTeamMember} className="space-y-2">
              <input required value={tName} onChange={(e) => setTName(e.target.value)} placeholder="Member Name" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
              <input required value={tRole} onChange={(e) => setTRole(e.target.value)} placeholder="Role (e.g. Head of Department)" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
              <input value={tBio} onChange={(e) => setTBio(e.target.value)} placeholder="Short bio" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
              <button type="submit" className="btn-primary px-4 py-2 text-sm">Add Core Team Member</button>
            </form>
            <div className="space-y-2">
              {team.map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-[#F0FAF4] flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold">{m.name}</p>
                    <p className="text-[#64748B]">{m.role}</p>
                  </div>
                  <button type="button" onClick={() => deleteTeamMember(m.id)} className="text-[#EF4444] font-semibold">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'announcements' && (
        <form onSubmit={postAnnouncement} className="aayvagam-card p-6 max-w-xl space-y-3">
          <h3 className="font-heading font-bold text-base">Publish Platform Announcement</h3>
          <input required value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement Title" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
          <textarea required rows={3} value={annMsg} onChange={(e) => setAnnMsg(e.target.value)} placeholder="Announcement Message" className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
          <button type="submit" className="btn-primary px-5 py-2.5 text-sm">Publish</button>
        </form>
      )}

      {activeTab === 'audit' && (
        <div className="aayvagam-card p-5 space-y-2">
          <h3 className="font-heading font-bold text-base flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0B8F68]" /> Recent Administrative Audit Logs
          </h3>
          {logs.map((l) => (
            <div key={l.id} className="p-3 rounded-xl bg-[#F0FAF4] text-xs flex justify-between gap-2">
              <span><strong>{l.action}</strong> ({l.target_model}) — {l.details}</span>
              <span className="text-[#64748B] shrink-0">{l.actor_email || 'System'}</span>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
