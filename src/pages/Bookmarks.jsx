import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bookmarksAPI } from '../services/api';
import QuestionCard from '../components/test/QuestionCard';
import Button from '../components/common/Button';
import Spinner from '../components/common/Spinner';
import toast from 'react-hot-toast';

const Bookmarks = () => {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => bookmarksAPI.getAll().then((r) => r.data.data.bookmarks),
  });

  const removeMutation = useMutation({
    mutationFn: (questionId) => bookmarksAPI.remove(questionId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['bookmarks'] }); toast.success('Bookmark removed'); },
  });

  if (isLoading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 animate-page-enter">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading font-bold text-2xl text-white">Bookmarks <span className="text-slate-500 font-normal text-lg">({data?.length || 0})</span></h1>
      </div>

      {!data?.length ? (
        <div className="text-center py-16 bg-surface-2 border border-slate-700/50 rounded-2xl">
          <p className="text-4xl mb-3">🔖</p>
          <p className="text-white font-semibold">No bookmarks yet</p>
          <p className="text-slate-400 text-sm mt-1">Bookmark questions during a test using the bookmark icon</p>
        </div>
      ) : (
        <div className="space-y-4">
          {data.map((bm, i) => (
            <div key={bm._id} className="relative">
              <QuestionCard
                question={bm.questionId}
                index={i}
                total={data.length}
                isReview
                isBookmarked
                onBookmark={() => removeMutation.mutate(bm.questionId._id)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
