import PropTypes from 'prop-types';
import { memo, lazy, Suspense } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import OptionButton from './OptionButton';
import Spinner from '../common/Spinner';
import Badge from '../common/Badge';

const SyntaxHighlighter = lazy(() =>
  Promise.all([
    import('react-syntax-highlighter').then(m => m.Prism),
    import('react-syntax-highlighter/dist/esm/styles/prism').then(m => m.vscDarkPlus),
  ]).then(([Prism, vscDarkPlus]) => ({
    default: (props) => <Prism {...props} style={vscDarkPlus} />,
  }))
);

const QuestionCard = memo(({
  question,
  index,
  total,
  selectedAnswer,
  onSelect,
  isReview = false,
  isBookmarked = false,
  onBookmark,
}) => {
  const options = [
    { label: 'A', text: question.options?.A },
    { label: 'B', text: question.options?.B },
    { label: 'C', text: question.options?.C },
    { label: 'D', text: question.options?.D },
  ];

  return (
    <div className="bg-surface-2 border border-slate-700/50 rounded-2xl p-6 shadow-card animate-page-enter">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-400 font-body">
            Question {index + 1} of {total}
          </span>
          {question.topic && (
            <Badge variant="brand" className="text-xs">{question.topic}</Badge>
          )}
        </div>
        {onBookmark && (
          <button
            onClick={onBookmark}
            className="p-2 rounded-full hover:bg-surface-4 transition-colors text-slate-400 hover:text-xp-DEFAULT"
            aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
          >
            {isBookmarked ? <BookmarkCheck size={18} className="text-xp-DEFAULT" /> : <Bookmark size={18} />}
          </button>
        )}
      </div>

      {/* Question text */}
      <p className="text-white font-heading font-semibold text-base mb-4 leading-relaxed">
        {question.questionText}
      </p>

      {/* Code snippet */}
      {question.type === 'code_snippet' && question.codeSnippet && (
        <div className="mb-5 rounded-xl overflow-hidden border border-slate-700">
          <Suspense fallback={<div className="p-4 bg-surface-3"><Spinner size="sm" /></div>}>
            <SyntaxHighlighter
              language={question.codeLanguage || 'javascript'}
              customStyle={{ margin: 0, borderRadius: 0, fontSize: '0.85rem' }}
            >
              {question.codeSnippet}
            </SyntaxHighlighter>
          </Suspense>
        </div>
      )}

      {/* Options */}
      <div className="space-y-2.5">
        {options.map(({ label, text }) => (
          <OptionButton
            key={label}
            label={label}
            text={text}
            selected={selectedAnswer === label}
            correct={isReview && question.correctAnswer === label}
            wrong={isReview && selectedAnswer === label && question.correctAnswer !== label}
            disabled={isReview}
            onClick={() => !isReview && onSelect?.(label)}
          />
        ))}
      </div>

      {/* Explanation (review mode only) */}
      {isReview && question.explanation && (
        <div className="mt-5 p-4 bg-brand-500/10 border border-brand-500/30 rounded-xl">
          <p className="text-sm font-medium text-brand-300 mb-1">Explanation</p>
          <p className="text-sm text-slate-300 leading-relaxed">{question.explanation}</p>
        </div>
      )}
    </div>
  );
});

QuestionCard.displayName = 'QuestionCard';
QuestionCard.propTypes = {
  question: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  selectedAnswer: PropTypes.string,
  onSelect: PropTypes.func,
  isReview: PropTypes.bool,
  isBookmarked: PropTypes.bool,
  onBookmark: PropTypes.func,
};

export default QuestionCard;
