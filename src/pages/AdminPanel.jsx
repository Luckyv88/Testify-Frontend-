import { lazy, Suspense, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { questionsAPI } from '../services/api';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Spinner from '../components/common/Spinner';
import { SUBJECTS, DIFFICULTIES } from '../utils/constants';
import { clsx } from 'clsx';

const TABS = ['Questions', 'Bulk Import'];

const AdminPanel = () => {
  const [tab, setTab] = useState('Questions');
  const [filter, setFilter] = useState({ subject: '', difficulty: '' });
  const qc = useQueryClient();

  const { data: questions, isLoading } = useQuery({
    queryKey: ['admin-questions', filter],
    queryFn: () => questionsAPI.getRandom({ subject: filter.subject, difficulty: filter.difficulty, count: 50 }).then((r) => r.data.data.questions),
    enabled: !!(filter.subject && filter.difficulty),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => questionsAPI.update(id, { isActive: !isActive }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-questions'] }); toast.success('Updated'); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => questionsAPI.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-questions'] }); toast.success('Deactivated'); },
  });

  const [bulkJson, setBulkJson] = useState('');
  const importMutation = useMutation({
    mutationFn: () => {
      const questions = JSON.parse(bulkJson);
      return questionsAPI.bulkImport({ questions });
    },
    onSuccess: (res) => toast.success(`${res.data.data.imported} questions imported`),
    onError: () => toast.error('Invalid JSON or import failed'),
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-page-enter">
      <h1 className="font-heading font-bold text-2xl text-white mb-6">Admin Panel</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-3 rounded-xl p-1 mb-6 w-fit">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={clsx('px-5 py-2 rounded-lg text-sm font-medium transition-all', tab === t ? 'bg-brand-500 text-white' : 'text-slate-400 hover:text-white')}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Questions' && (
        <div>
          <div className="flex gap-3 mb-5 flex-wrap">
            <select className="bg-surface-3 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200"
              value={filter.subject} onChange={(e) => setFilter({ ...filter, subject: e.target.value })}>
              <option value="">Select Subject</option>
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            <select className="bg-surface-3 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200"
              value={filter.difficulty} onChange={(e) => setFilter({ ...filter, difficulty: e.target.value })}>
              <option value="">Select Difficulty</option>
              {DIFFICULTIES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </div>

          {isLoading && <div className="flex justify-center py-10"><Spinner /></div>}
          {questions?.map((q) => (
            <div key={q._id} className="bg-surface-2 border border-slate-700/50 rounded-xl p-4 mb-3 flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white line-clamp-2">{q.questionText}</p>
                <div className="flex gap-2 mt-2">
                  <Badge variant={q.difficulty}>{q.difficulty}</Badge>
                  <span className="text-xs text-slate-500">{q.topic}</span>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button size="sm" variant="secondary" onClick={() => toggleMutation.mutate({ id: q._id, isActive: q.isActive })}>
                  {q.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'Bulk Import' && (
        <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6 max-w-2xl">
          <p className="text-slate-300 text-sm mb-3">Paste a JSON array of question objects:</p>
          <textarea
            value={bulkJson}
            onChange={(e) => setBulkJson(e.target.value)}
            rows={12}
            className="w-full bg-surface-3 border border-slate-700 rounded-xl p-4 text-sm font-mono text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            placeholder='[{"subject":"python","topic":"OOP","difficulty":"easy","type":"text","questionText":"...","options":{"A":"...","B":"...","C":"...","D":"..."},"correctAnswer":"A","explanation":"..."}]'
          />
          <Button className="mt-4" onClick={() => importMutation.mutate()} loading={importMutation.isPending}>
            Import Questions
          </Button>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
