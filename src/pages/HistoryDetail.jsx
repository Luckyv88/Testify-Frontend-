import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { testsAPI } from '../services/api';
import QuestionCard from '../components/test/QuestionCard';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import { formatDate, formatDuration } from '../utils/formatDate';
import { PASS_THRESHOLD } from '../utils/constants';

const HistoryDetail = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['test-session', sessionId],
    queryFn: () => testsAPI.getSession(sessionId).then((r) => r.data.data.session),
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!data) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-page-enter">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/history')}>← Back</Button>
        <h1 className="font-heading font-bold text-xl text-white">Test Review</h1>
      </div>

      <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6 mb-6 flex flex-wrap gap-4 items-center justify-between">
        <div>
          <p className="text-slate-400 text-sm">{formatDate(data.createdAt)}</p>
          <p className="font-heading font-bold text-3xl text-white mt-1">{data.percentage}%</p>
          <p className="text-slate-400 text-sm">{data.score}/{data.totalQuestions} correct · {formatDuration(data.totalTimeTaken)}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Badge variant={data.difficulty}>{data.difficulty}</Badge>
          <Badge variant={data.percentage >= PASS_THRESHOLD ? 'success' : 'error'}>
            {data.percentage >= PASS_THRESHOLD ? 'Passed' : 'Failed'}
          </Badge>
        </div>
      </div>

      <div className="space-y-4">
        {data.questions?.map((q, i) => {
          // getSession returns populated subdocs: { questionId: {...}, selectedAnswer, isCorrect }
          // Flatten so QuestionCard receives question fields at the top level
          const questionData = q.questionId && typeof q.questionId === 'object' ? { ...q.questionId, selectedAnswer: q.selectedAnswer, isCorrect: q.isCorrect } : q;
          return (
            <QuestionCard key={questionData._id || i} question={questionData} index={i} total={data.totalQuestions} selectedAnswer={questionData.selectedAnswer} isReview />
          );
        })}
      </div>
    </div>
  );
};

export default HistoryDetail;
