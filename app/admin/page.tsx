'use client';

import { useEffect, useState } from 'react';
import { useAuth, UserData } from '@/lib/auth-context';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ShieldAlert } from 'lucide-react';
import Image from 'next/image';

interface GlobalSettings {
  id: string;
  whatsappLink: string;
  videoUrl: string;
  updatedAt: number;
}

export default function AdminDashboard() {
  const { userData } = useAuth();
  const [users, setUsers] = useState<UserData[]>([]);
  const [settings, setSettings] = useState<GlobalSettings>({ id: 'global', whatsappLink: '', videoUrl: '', updatedAt: 0 });
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  useEffect(() => {
    if (userData?.role === 'admin') {
      fetchUsers();
      fetchSettings();
    }
  }, [userData]);

  const fetchUsers = async () => {
    try {
      const snap = await getDocs(collection(db, 'users'));
      setUsers(snap.docs.map(d => d.data() as UserData).sort((a,b) => b.createdAt - a.createdAt));
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const snap = await getDoc(doc(db, 'settings', 'global'));
      if (snap.exists()) {
        setSettings(snap.data() as GlobalSettings);
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch settings');
    } finally {
      setLoadingSettings(false);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setError('');
    setSuccess('');
    try {
      const ref = doc(db, 'settings', 'global');
      const snap = await getDoc(ref);
      const data = {
        ...settings,
        id: 'global',
        updatedAt: Date.now()
      };
      if (snap.exists()) {
        await updateDoc(ref, data);
      } else {
        await setDoc(ref, data);
      }
      setSettings(data);
      setSuccess('Settings saved successfully');
    } catch (err: any) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const toggleRole = async (userId: string, currentRole: string) => {
    try {
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      await updateDoc(doc(db, 'users', userId), {
        role: newRole,
        updatedAt: Date.now()
      });
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch (err: any) {
      alert(err.message || 'Failed to update role');
    }
  };

  if (!userData) return null;
  if (userData.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <ShieldAlert className="w-16 h-16 text-destructive" />
        <h2 className="text-2xl font-bold">Access Denied</h2>
        <p className="text-muted-foreground">You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 py-8 space-y-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-2">Manage users and global platform settings.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        
        {/* Settings Panel */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Global Settings</h2>
            {loadingSettings ? (
              <div className="flex justify-center p-4"><Loader2 className="animate-spin w-6 h-6" /></div>
            ) : (
              <form onSubmit={saveSettings} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp Group Link</Label>
                  <Input 
                    id="whatsapp" 
                    value={settings.whatsappLink} 
                    onChange={e => setSettings({...settings, whatsappLink: e.target.value})}
                    placeholder="https://chat.whatsapp.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="videoUrl">Special Video URL</Label>
                  <Input 
                    id="videoUrl" 
                    value={settings.videoUrl} 
                    onChange={e => setSettings({...settings, videoUrl: e.target.value})}
                    placeholder="https://..."
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                {success && <p className="text-sm text-green-500">{success}</p>}
                <Button type="submit" disabled={savingSettings} className="w-full">
                  {savingSettings && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Settings
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Users Panel */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">User Management ({users.length})</h2>
            </div>
            {loadingUsers ? (
              <div className="flex justify-center p-8"><Loader2 className="animate-spin w-8 h-8" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-md">User</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3 rounded-tr-md text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3 flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-muted overflow-hidden relative shrink-0">
                            {u.photoURL && <Image src={u.photoURL} alt={u.username} fill className="object-cover" referrerPolicy="no-referrer" />}
                          </div>
                          <span className="font-medium truncate max-w-[150px]">{u.username}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button 
                            variant="secondary" 
                            size="sm"
                            disabled={userData.id === u.id} // prevent self-demotion
                            onClick={() => toggleRole(u.id, u.role)}
                          >
                            {u.role === 'admin' ? 'Demote' : 'Make Admin'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
