import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const Profile = () => {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ name: user?.name || '', college: user?.college || '', targetRole: user?.targetRole || '', avatar: user?.avatar || '' });

  const mutation = useMutation({
    mutationFn: (data) => authAPI.updateMe(data),
    onSuccess: (res) => {
      updateUser(res.data.data.user);
      toast.success('Profile updated!');
    },
  });

  return (
    <div className="max-w-lg mx-auto px-4 py-10 animate-page-enter">
      <h1 className="font-heading font-bold text-2xl text-white mb-6">Profile</h1>

      <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6 space-y-5">
        {user?.avatar && (
          <div className="flex justify-center mb-2">
            <img src={user.avatar} alt="Avatar" className="w-20 h-20 rounded-full object-cover border-2 border-brand-500" />
          </div>
        )}

        <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="College / University" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} placeholder="Optional" />
        <Input label="Target Role" value={form.targetRole} onChange={(e) => setForm({ ...form, targetRole: e.target.value })} placeholder="e.g. Full Stack Developer" />
        <Input label="Avatar URL" value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} placeholder="https://..." />

        <Button className="w-full" loading={mutation.isPending} onClick={() => mutation.mutate(form)}>
          Save Changes
        </Button>
      </div>

      <div className="mt-4 bg-surface-2 border border-slate-700/50 rounded-2xl p-5">
        <p className="text-slate-400 text-sm">Email: <span className="text-white">{user?.email}</span></p>
        <p className="text-slate-400 text-sm mt-1">Role: <span className="text-white capitalize">{user?.role}</span></p>
        <p className="text-slate-400 text-sm mt-1">XP: <span className="text-xp-DEFAULT font-bold">{user?.xp?.toLocaleString()}</span></p>
      </div>
    </div>
  );
};

export default Profile;
