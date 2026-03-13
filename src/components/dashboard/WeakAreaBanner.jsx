import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import Button from '../common/Button';

const WeakAreaBanner = ({ weakAreas }) => {
  const navigate = useNavigate();
  if (!weakAreas || weakAreas.length === 0) return null;
  const worst = weakAreas[0];

  return (
    <div className="bg-warning/10 border border-warning/30 rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3">
        <AlertTriangle className="text-warning flex-shrink-0" size={22} />
        <div>
          <p className="font-semibold text-white">Weak Area Detected</p>
          <p className="text-sm text-slate-400">
            You scored <span className="text-warning font-bold">{worst.accuracy}%</span> in <span className="font-medium text-white">{worst.subject.toUpperCase()} — {worst.topic}</span>
          </p>
        </div>
      </div>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => navigate('/smart-review')}
        className="border-warning/40 text-warning hover:bg-warning/10"
      >
        Practice Now
      </Button>
    </div>
  );
};

WeakAreaBanner.propTypes = { weakAreas: PropTypes.array };

export default WeakAreaBanner;
