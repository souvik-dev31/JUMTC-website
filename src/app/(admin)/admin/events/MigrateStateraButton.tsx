'use client';

import React, { useState } from 'react';
import { Database, Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function MigrateStateraButton() {
  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [log, setLog] = useState<string[]>([]);

  const run = async () => {
    if (!confirm('This will migrate all Statera participant data into the new generic event system. Safe to run multiple times. Continue?')) return;
    setStatus('running');
    setLog([]);
    try {
      const res = await fetch('/api/admin/migrate-statera', { method: 'POST' });
      const data = await res.json();
      setLog(data.log ?? []);
      setStatus(data.success ? 'done' : 'error');
    } catch {
      setLog(['Network error']);
      setStatus('error');
    }
  };

  return (
    <div>
      <button
        onClick={run}
        disabled={status === 'running'}
        className="flex items-center gap-2 px-4 py-3 bg-amber-600 hover:bg-amber-700 disabled:bg-neutral-700 rounded-lg font-semibold transition-colors text-sm"
      >
        {status === 'running' ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : status === 'done' ? (
          <CheckCircle className="w-4 h-4" />
        ) : status === 'error' ? (
          <XCircle className="w-4 h-4" />
        ) : (
          <Database className="w-4 h-4" />
        )}
        {status === 'running' ? 'Migrating…' : status === 'done' ? 'Migration Done' : status === 'error' ? 'Migration Failed' : 'Migrate Statera Data'}
      </button>

      {log.length > 0 && (
        <div className={`mt-2 p-3 rounded-lg text-xs font-mono space-y-1 ${status === 'done' ? 'bg-green-500/10 border border-green-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
          {log.map((l, i) => <div key={i} className={status === 'done' ? 'text-green-400' : 'text-red-400'}>{l}</div>)}
        </div>
      )}
    </div>
  );
}
