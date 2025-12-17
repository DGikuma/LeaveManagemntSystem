import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';

export default function SupervisorAction() {
  const router = useRouter();
  const { request_id, action, token } = router.query;
  const [message, setMessage] = useState('🔄 Processing your request...');

  useEffect(() => {
    if (!request_id || !action || !token) return;

    const processAction = async () => {
      try {
        const res = await axios.post('/api/auto-approve-reject', {
          request_id,
          action,
          token,
          reason: action === 'reject' ? 'Rejected via email link' : undefined,
        });

        setMessage(res.data.message || 'Action completed successfully.');
        setTimeout(() => {
          router.push('/supervisor-dashboard');
        }, 3000);
      } catch (err) {
        setMessage('❌ Error: ' + (err.response?.data?.error || err.message));
      }
    };

    processAction();
  }, [request_id, action, token]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 text-center px-4">
      <div className="max-w-lg bg-white shadow-xl rounded-xl p-6">
        <h1 className="text-xl font-bold mb-4">Supervisor Action</h1>
        <p className="text-lg text-gray-700">{message}</p>
        <p className="text-sm text-gray-500 mt-2">
          Redirecting to dashboard in 3 seconds...
        </p>
      </div>
    </div>
  );
}
