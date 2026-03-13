import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { testsAPI } from '../services/api';
import { useTestStore } from '../store/testStore';
import QuestionCard from '../components/test/QuestionCard';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Spinner from '../components/common/Spinner';
import { formatDuration } from '../utils/formatDate';
import { PASS_THRESHOLD } from '../utils/constants';

const ScoreCircle = ({ percentage }) => {
  const color = percentage >= 80 ? 'text-success' : percentage >= 60 ? 'text-yellow-400' : 'text-error';
  return (
    <div className={`text-center animate-count-up ${color}`}>
      <p className="text-7xl font-heading font-extrabold">{percentage}<span className="text-3xl">%</span></p>
    </div>
  );
};

const TestResults = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { resetTest } = useTestStore();

  const { data, isLoading } = useQuery({
    queryKey: ['test-session', sessionId],
    queryFn: () => testsAPI.getSession(sessionId).then((r) => r.data.data.session),
  });

  useEffect(() => {
    resetTest();
  }, [resetTest]);

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (!data) return null;

  const passed = data.percentage >= PASS_THRESHOLD;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-page-enter">
      {/* Score summary */}
      <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-8 text-center mb-6">
        <ScoreCircle percentage={data.percentage} />
        <p className="font-heading font-semibold text-white text-xl mt-2">
          {data.score} / {data.totalQuestions} correct
        </p>
        <div className="flex items-center justify-center gap-3 mt-3">
          <Badge variant={passed ? 'success' : 'error'}>{passed ? '✓ Passed' : '✗ Failed'}</Badge>
          <Badge variant={data.difficulty}>{data.difficulty}</Badge>
          <span className="text-slate-400 text-sm">{formatDuration(data.totalTimeTaken)}</span>
        </div>
        {data.certificateIssued && (
          <p className="text-xp-DEFAULT text-sm mt-3">🏆 Certificate issued! Check your certificates page.</p>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 justify-center mb-8">
        <Button onClick={() => navigate('/test/configure', { state: { subject: data.subject } })}>Retake Same Subject</Button>
        <Button variant="secondary" onClick={() => navigate('/test/configure')}>Try Different Subject</Button>
        <Button variant="secondary" onClick={() => navigate('/dashboard')}>Dashboard</Button>
      </div>

      {/* Question review */}
      <h2 className="font-heading font-semibold text-white mb-4">Question Review</h2>
      <div className="space-y-4">
        {data.questions?.map((q, i) => {
          // getSession returns populated subdocs: { questionId: {...}, selectedAnswer, isCorrect }
          // Flatten so QuestionCard receives question fields at the top level
          const questionData = q.questionId && typeof q.questionId === 'object' ? { ...q.questionId, selectedAnswer: q.selectedAnswer, isCorrect: q.isCorrect } : q;
          return (
            <QuestionCard
              key={questionData._id || i}
              question={questionData}
              index={i}
              total={data.totalQuestions}
              selectedAnswer={questionData.selectedAnswer}
              isReview
            />
          );
        })}
      </div>
    </div>
  );
};

export default TestResults;
