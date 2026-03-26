'use client';
import { useAuthStore } from '@/store/authStore';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { User, Bell, Shield, Palette } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useLanguageStore } from '@/store/languageStore';
import { translations } from '@/i18n/translations';

export default function SettingsPage() {
  const { user, token, setAuth } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  
  // Profile State
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  // Security State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityLoading, setSecurityLoading] = useState(false);
  const [securityMsg, setSecurityMsg] = useState({ type: '', text: '' });

  // Prefs & Notifications
  const { theme: nextTheme, setTheme: setNextTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { language: savedLang, previewLanguage, setPreviewLanguage, setLanguage } = useLanguageStore();
  const currentLang = previewLanguage || savedLang;
  const [notifyTask, setNotifyTask] = useState(true);
  const [notifyMention, setNotifyMention] = useState(true);
  const [notifyPush, setNotifyPush] = useState(false);
  const [prefsMsg, setPrefsMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    setMounted(true);
    if (user) {
      setEditName(user.name);
      setEditEmail(user.email);
    }
    // Load mocks
    setNotifyTask(localStorage.getItem('protasker_notif_task') !== 'false');
    setNotifyMention(localStorage.getItem('protasker_notif_mention') !== 'false');
    setNotifyPush(localStorage.getItem('protasker_notif_push') === 'true');
    return () => setPreviewLanguage(null);
  }, [user, setPreviewLanguage]);

  const handleUpdateProfile = async () => {
    if (!editName.trim() || !editEmail.trim()) return;
    setProfileLoading(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const { data } = await api.put('/auth/me', { name: editName, email: editEmail });
      setAuth(data, token!);
      setProfileMsg({ type: 'success', text: translations[currentLang as keyof typeof translations]?.successProfile || 'Profile updated successfully!' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setProfileMsg({ type: 'error', text: err.response?.data?.error || 'Failed to update profile' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || newPassword !== confirmPassword) return;
    setSecurityLoading(true);
    setSecurityMsg({ type: '', text: '' });
    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      setSecurityMsg({ type: 'success', text: translations[currentLang as keyof typeof translations]?.successPwd || 'Password changed successfully!' });
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setSecurityMsg({ type: 'error', text: err.response?.data?.error || 'Failed to change password' });
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleSavePrefs = () => {
    if (previewLanguage) setLanguage(previewLanguage);
    localStorage.setItem('protasker_notif_task', notifyTask.toString());
    localStorage.setItem('protasker_notif_mention', notifyMention.toString());
    localStorage.setItem('protasker_notif_push', notifyPush.toString());
    setPrefsMsg({ type: 'success', text: translations[currentLang as keyof typeof translations]?.successPrefs || 'Preferences saved locally.' });
    setTimeout(() => setPrefsMsg({ type: '', text: '' }), 3000);
  };

  const t = translations[currentLang as keyof typeof translations] || translations.en;

  const tabs = [
    { id: 'profile', label: t.profile, icon: User },
    { id: 'preferences', label: t.preferences, icon: Palette },
    { id: 'notifications', label: t.notifications, icon: Bell },
    { id: 'security', label: t.security, icon: Shield },
  ];

  if (!user) return null;

  const inputCls = 'w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-all focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8';
  const btnCls   = 'h-9 px-4 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50';
  const msgCls   = (type: string) => `px-3 py-2.5 rounded-lg text-sm ${type === 'error' ? 'bg-red-50 border border-red-100 text-red-600' : 'bg-emerald-50 border border-emerald-100 text-emerald-700'}`;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="h-14 px-6 border-b border-zinc-100 bg-white flex items-center shrink-0">
        <h1 className="text-sm font-semibold text-zinc-900">{t.settings}</h1>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="flex h-full">
          {/* Tab nav */}
          <aside className="w-48 shrink-0 border-r border-zinc-100 bg-white p-3 space-y-0.5">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setProfileMsg({ type: '', text: '' }); setSecurityMsg({ type: '', text: '' }); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800'
                }`}
              >
                <tab.icon size={15} className="shrink-0" />
                {tab.label}
              </button>
            ))}
          </aside>

          {/* Content */}
          <div className="flex-1 overflow-auto p-8">
            <div className="max-w-md space-y-6">

              {/* Profile */}
              {activeTab === 'profile' && (
                <>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">{t.profileDetails}</h2>
                    <p className="text-sm text-zinc-400 mt-0.5">{t.profileDesc}</p>
                  </div>
                  {profileMsg.text && <div className={msgCls(profileMsg.type)}>{profileMsg.text}</div>}
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-zinc-500">{t.fullName}</label>
                      <input value={editName} onChange={e => setEditName(e.target.value)} className={inputCls} placeholder="Your name" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-zinc-500">{t.emailAddress}</label>
                      <input value={editEmail} onChange={e => setEditEmail(e.target.value)} type="email" className={inputCls} placeholder="you@company.com" />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-zinc-100">
                    <button onClick={handleUpdateProfile} disabled={profileLoading || !editName.trim() || !editEmail.trim()} className={btnCls}>
                      {profileLoading ? t.saving : t.saveChanges}
                    </button>
                  </div>
                </>
              )}

              {/* Preferences */}
              {activeTab === 'preferences' && (
                <>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">{t.preferences}</h2>
                    <p className="text-sm text-zinc-400 mt-0.5">{t.customize}</p>
                  </div>
                  {prefsMsg.text && <div className={msgCls('success')}>{prefsMsg.text}</div>}
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-zinc-500">{t.theme}</label>
                      <select value={mounted ? nextTheme : 'system'} onChange={e => setNextTheme(e.target.value)} className={inputCls}>
                        <option value="system">{t.systemDefault}</option>
                        <option value="light">{t.lightMode}</option>
                        <option value="dark">{t.darkMode}</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-zinc-500">{t.language}</label>
                      <select value={currentLang} onChange={e => setPreviewLanguage(e.target.value)} className={inputCls}>
                        <option value="en">English (US)</option>
                        <option value="th">Thai (ภาษาไทย)</option>
                      </select>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-zinc-100">
                    <button onClick={handleSavePrefs} className={btnCls}>{t.savePrefs}</button>
                  </div>
                </>
              )}

              {/* Notifications */}
              {activeTab === 'notifications' && (
                <>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">{t.notifications}</h2>
                    <p className="text-sm text-zinc-400 mt-0.5">{t.notifDesc}</p>
                  </div>
                  {prefsMsg.text && <div className={msgCls('success')}>{prefsMsg.text}</div>}
                  <div className="space-y-3">
                    {[
                      { key: 'task',    val: notifyTask,    set: setNotifyTask,    label: t.emailTask },
                      { key: 'mention', val: notifyMention, set: setNotifyMention, label: t.emailMention },
                      { key: 'push',    val: notifyPush,    set: setNotifyPush,    label: t.pushNotif },
                    ].map(({ key, val, set, label }) => (
                      <label key={key} className="flex items-center gap-3 cursor-pointer py-3 px-4 rounded-xl border border-zinc-100 hover:border-zinc-200 bg-white transition-colors">
                        <input type="checkbox" checked={val} onChange={e => set(e.target.checked)} className="w-4 h-4 rounded border-zinc-300 accent-zinc-900" />
                        <span className="text-sm text-zinc-700">{label}</span>
                      </label>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-zinc-100">
                    <button onClick={handleSavePrefs} className={btnCls}>{t.saveNotifs}</button>
                  </div>
                </>
              )}

              {/* Security */}
              {activeTab === 'security' && (
                <>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">{t.security}</h2>
                    <p className="text-sm text-zinc-400 mt-0.5">{t.secDesc}</p>
                  </div>
                  {securityMsg.text && <div className={msgCls(securityMsg.type)}>{securityMsg.text}</div>}
                  <div className="space-y-4">
                    {[
                      { label: t.currentPwd, val: currentPassword, set: setCurrentPassword },
                      { label: t.newPwd,     val: newPassword,     set: setNewPassword },
                      { label: t.confirmPwd, val: confirmPassword, set: setConfirmPassword },
                    ].map(({ label, val, set }) => (
                      <div key={label} className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-500">{label}</label>
                        <input type="password" value={val} onChange={e => set(e.target.value)} placeholder="••••••••" className={inputCls} />
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-zinc-100">
                    <button onClick={handleUpdatePassword} disabled={securityLoading || !currentPassword || !newPassword || newPassword !== confirmPassword} className={btnCls}>
                      {securityLoading ? t.updating : t.updatePwd}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

