import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTestStore } from '../store/testStore';
import { useTimer } from '../hooks/useTimer';
import { testsAPI, bookmarksAPI } from '../services/api';
import QuestionCard from '../components/test/QuestionCard';
import TimerBar from '../components/test/TimerBar';
import ProgressBar from '../components/test/ProgressBar';
import Button from '../components/common/Button';

const TestTaking = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { currentSession, currentQuestionIndex, answers, answerQuestion, nextQuestion, prevQuestion, resetTest, setSubmitting, isSubmitting } = useTestStore();
  const [bookmarked, setBookmarked] = useState(new Set());

  // If no session in store (e.g. page refresh), redirect
  useEffect(() => {
    if (!currentSession) navigate('/test/configure');
  }, [currentSession, navigate]);

  const totalTime = currentSession?.totalQuestions * 60 || 0;
  const timeRemaining = useTimer(handleAutoSubmit);

  async function handleAutoSubmit() {
    toast('Time is up! Submitting...', { icon: '⏱️' });
    await submitTest();
  }

  const submitTest = async () => {
    if (isSubmitting) return;
    setSubmitting(true);
    try {
      await testsAPI.submit(sessionId, {
        answers,
        totalTimeTaken: totalTime - timeRemaining,
      });
      navigate(`/test/${sessionId}/results`);
    } catch (_) {
      setSubmitting(false);
    }
  };

  const handleBookmark = async (questionId) => {
    if (bookmarked.has(questionId)) {
      await bookmarksAPI.remove(questionId);
      setBookmarked((prev) => { const s = new Set(prev); s.delete(questionId); return s; });
    } else {
      await bookmarksAPI.add(questionId);
      setBookmarked((prev) => new Set(prev).add(questionId));
    }
  };

  if (!currentSession) return null;

  const question = currentSession.questions[currentQuestionIndex];
  const isExam = currentSession.mode === 'exam';
  const isLast = currentQuestionIndex === currentSession.totalQuestions - 1;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 animate-page-enter">
      <div className="mb-5 space-y-3">
        {isExam && <TimerBar timeRemaining={timeRemaining} totalTime={totalTime} />}
        <ProgressBar current={currentQuestionIndex} total={currentSession.totalQuestions} />
      </div>

      <QuestionCard
        question={question}
        index={currentQuestionIndex}
        total={currentSession.totalQuestions}
        selectedAnswer={answers[currentQuestionIndex]}
        onSelect={(opt) => answerQuestion(currentQuestionIndex, opt)}
        isBookmarked={bookmarked.has(question._id)}
        onBookmark={() => handleBookmark(question._id)}
      />

      <div className="flex items-center justify-between mt-5 gap-3">
        {!isExam && currentQuestionIndex > 0 && (
          <Button variant="secondary" onClick={prevQuestion}>Back</Button>
        )}
        <div className="ml-auto flex gap-3">
          {!isLast ? (
            <Button onClick={nextQuestion} disabled={!answers[currentQuestionIndex]}>Next</Button>
          ) : (
            <Button onClick={submitTest} loading={isSubmitting}>
              Submit Test
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestTaking;
