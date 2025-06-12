// /pages/supervisor-action.jsx
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';

export default function SupervisorAction() {
  const router = useRouter();
  const { request_id, action, token } = router.query;
  const [message, setMessage] = useState('Processing your request...');

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingPage, setIsLoadingPage] = useState(true);
  const [loading, setLoading] = useState(true);

   useEffect(() => {
              const timer = setTimeout(() => setLoading(false), 5000);
              return () => clearTimeout(timer);
          }, []);
  

  useEffect(() => {
    if (!request_id || !action || !token) return;

    const takeAction = async () => {
      try {
        const res = await axios.post('/api/auto-approve-reject', {
          request_id,
          action,
          token,
          reason: action === 'reject' ? 'Rejected via email link' : undefined,
        });

        setMessage(res.data.message || 'Action completed successfully.');

        // Redirect to dashboard after 3 seconds
        setTimeout(() => {
          router.push('/supervisor-dashboard');
        }, 3000);
      } catch (err) {
        setMessage('❌ Error: ' + (err.response?.data?.error || err.message));
      }
    };

    takeAction();
  }, [request_id, action, token]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 text-center px-4">
      <div className="max-w-lg bg-white shadow-lg rounded-xl p-6">
        <h1 className="text-xl font-semibold mb-4">{message}</h1>
        <p className="text-sm text-gray-500">
          You’ll be redirected to the Supervisor Dashboard shortly...
        </p>
      </div>
    </div>
  );
}
