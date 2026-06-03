import { Link } from 'react-router-dom';
import { HiOutlineHome } from 'react-icons/hi2';
import Button from '../components/ui/Button';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
      <div className="text-center animate-fadeIn">
        <div className="relative mb-8">
          <h1 className="text-[120px] sm:text-[180px] font-extrabold text-dark-800/50 leading-none select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-primary-500/20 to-purple-500/20 backdrop-blur-sm animate-pulse-slow" />
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
          Page Not Found
        </h2>
        <p className="text-dark-400 max-w-md mx-auto mb-8">
          Oops! The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>

        <Link to="/dashboard">
          <Button variant="primary" size="lg" className="inline-flex items-center gap-2">
            <HiOutlineHome className="w-5 h-5" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
