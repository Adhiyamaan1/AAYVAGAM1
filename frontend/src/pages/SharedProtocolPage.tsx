import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import { Logo } from '../components/Logo';
import type { ProtocolItem } from '../types';

export const SharedProtocolPage: React.FC = () => {
  const { token } = useParams();
  const [protocol, setProtocol] = useState<ProtocolItem | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    apiFetch<ProtocolItem>(`/teachers/protocols/shared/${token}/`)
      .then(setProtocol)
      .catch((e) => setError(e.message || 'Access denied or protocol not found.'));
  }, [token]);

  return (
    <div className="min-h-screen bg-[#EAF8F0] p-6">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/" className="text-sm font-semibold text-[#0B8F68] hover:underline">
            Home
          </Link>
        </div>

        {error ? (
          <div className="aayvagam-card p-6 text-sm text-[#EF4444]">
            {error} (Sign in as an enrolled student or faculty member to view class protocols.)
          </div>
        ) : protocol ? (
          <div className="aayvagam-card p-6 space-y-4">
            <span className="text-xs font-bold uppercase text-[#0B8F68]">
              Shared Laboratory Protocol • v{protocol.version}
            </span>
            <h1 className="font-heading text-2xl font-extrabold text-[#17212B]">
              {protocol.title}
            </h1>
            {protocol.objectives && <p className="text-sm text-[#64748B]">{protocol.objectives}</p>}
            {protocol.steps?.length > 0 && (
              <div>
                <h2 className="font-heading font-bold text-sm mb-2">Procedure Steps</h2>
                <ol className="list-decimal list-inside text-sm space-y-1.5">
                  {protocol.steps.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              </div>
            )}
            {protocol.safety_notes && (
              <div className="p-3.5 rounded-xl bg-[#FEF9EC] text-xs text-[#78530E]">
                <strong>Safety Notes:</strong> {protocol.safety_notes}
              </div>
            )}
          </div>
        ) : (
          <div className="aayvagam-card p-6 text-sm text-[#64748B]">Loading protocol...</div>
        )}
      </div>
    </div>
  );
};
