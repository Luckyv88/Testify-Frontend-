import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsAPI } from '../services/api';
import QuestionCard from '../components/test/QuestionCard';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import ProgressBar from '../components/test/ProgressBar';

const SmartReview = () => {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const { data: questions, isLoading } = useQuery({
    queryKey: ['smart-review'],
    queryFn: () => analyticsAPI.getSmartReview().then((r) => r.data.data.questions),
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  if (!questions?.length) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center animate-page-enter">
        <p className="text-5xl mb-4">🎉</p>
        <h2 className="font-heading font-bold text-2xl text-white mb-2">All caught up!</h2>
        <p className="text-slate-400">No questions due for review. Come back in a few days.</p>
      </div>
    );
  }

  const question = questions[index];
  const isDone = index >= questions.length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 animate-page-enter">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-heading font-bold text-2xl text-white">Smart Review</h1>
        <span className="text-sm text-slate-400">{questions.length} due</span>
      </div>

      {!isDone && (
        <>
          <div className="mb-5">
            <ProgressBar current={index} total={questions.length} />
          </div>
          <QuestionCard
            question={{ ...question, correctAnswer: revealed ? question.correctAnswer : undefined }}
            index={index}
            total={questions.length}
            isReview={revealed}
          />
          <div className="flex gap-3 mt-5 justify-end">
            {!revealed ? (
              <Button onClick={() => setRevealed(true)}>Reveal Answer</Button>
            ) : (
              <Button onClick={() => { setIndex(i => i + 1); setRevealed(false); }}>
                {index < questions.length - 1 ? 'Next Question' : 'Finish Review'}
              </Button>
            )}
          </div>
        </>
      )}

      {isDone && (
        <div className="text-center py-12 bg-surface-2 border border-slate-700/50 rounded-2xl">
          <p className="text-5xl mb-4">✅</p>
          <h2 className="font-heading font-bold text-2xl text-white mb-2">Review complete!</h2>
          <p className="text-slate-400">You reviewed {questions.length} questions. Keep it up!</p>
        </div>
      )}
    </div>
  );
};

export default SmartReview;
