import { useQuery, useMutation } from '@tanstack/react-query';
import { certificatesAPI } from '../services/api';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Spinner from '../components/common/Spinner';
import { formatDate } from '../utils/formatDate';
import { SUBJECTS } from '../utils/constants';
import toast from 'react-hot-toast';

const Certificates = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => certificatesAPI.getAll().then((r) => r.data.data.certificates),
  });

  const downloadMutation = useMutation({
    mutationFn: (sessionId) => certificatesAPI.generate(sessionId),
    onSuccess: (res, sessionId) => {
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${sessionId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Certificate downloaded!');
    },
  });

  const copyLink = (verificationId) => {
    navigator.clipboard.writeText(`${window.location.origin}/verify/${verificationId}`);
    toast.success('Verification link copied!');
  };

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-page-enter">
      <h1 className="font-heading font-bold text-2xl text-white mb-6">Certificates</h1>

      {!data?.length ? (
        <div className="text-center py-16 bg-surface-2 border border-slate-700/50 rounded-2xl">
          <p className="text-5xl mb-3">🏆</p>
          <p className="text-white font-semibold">No certificates yet</p>
          <p className="text-slate-400 text-sm mt-1">Score 80%+ on Hard difficulty to earn a certificate</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data.map((cert) => {
            const subjectInfo = SUBJECTS.find((s) => s.id === cert.subject);
            return (
              <div key={cert._id} className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6 hover:border-brand-500/40 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-2xl mb-1">{subjectInfo?.icon || '🏅'}</p>
                    <h3 className="font-heading font-semibold text-white">{subjectInfo?.label || cert.subject}</h3>
                  </div>
                  <Badge variant="success">{cert.percentage}%</Badge>
                </div>
                <p className="text-xs text-slate-500 mb-4">Issued {formatDate(cert.issuedAt)}</p>
                <p className="text-xs text-slate-600 font-mono mb-4">ID: {cert.verificationId}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => downloadMutation.mutate(cert.sessionId)} loading={downloadMutation.isPending}>
                    Download PDF
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => copyLink(cert.verificationId)}>
                    Copy Link
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Certificates;
