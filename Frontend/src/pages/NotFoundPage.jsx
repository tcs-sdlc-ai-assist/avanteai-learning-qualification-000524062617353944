import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <FileQuestion
          className="mx-auto h-16 w-16 text-gray-400"
          aria-hidden="true"
        />
        <h1 className="mt-4 text-3xl font-semibold text-foreground">404</h1>
        <p className="mt-2 text-foreground-muted">Page not found</p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
