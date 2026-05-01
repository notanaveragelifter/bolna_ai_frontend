import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Papa from 'papaparse';
import api from '../api/client';

const REQUIRED_COLS = ['name', 'phone', 'company', 'invoice_amount', 'due_date'];

type CsvRow = Record<string, string>;

export default function Upload() {
  const navigate            = useNavigate();
  const fileInputRef        = useRef<HTMLInputElement>(null);
  const [dragging, setDragging]       = useState(false);
  const [file, setFile]               = useState<File | null>(null);
  const [preview, setPreview]         = useState<CsvRow[]>([]);
  const [headers, setHeaders]         = useState<string[]>([]);
  const [campaignName, setCampaignName] = useState('');
  const [uploading, setUploading]     = useState(false);
  const [error, setError]             = useState('');
  const [success, setSuccess]         = useState<{ id: string } | null>(null);

  function parseFile(f: File) {
    setFile(f);
    setError('');
    Papa.parse<CsvRow>(f, {
      header: true,
      skipEmptyLines: true,
      complete: result => {
        const cols = result.meta.fields ?? [];
        const missing = REQUIRED_COLS.filter(c => !cols.includes(c));
        if (missing.length) {
          setError(`MISSING COLUMNS: ${missing.join(', ').toUpperCase()}`);
          setFile(null);
          return;
        }
        setHeaders(cols);
        setPreview(result.data.slice(0, 5));
      },
    });
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f?.name.endsWith('.csv')) parseFile(f);
  }, []);

  async function handleSubmit() {
    if (!file || !campaignName.trim()) {
      setError('CAMPAIGN NAME AND CSV FILE ARE REQUIRED.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const { data: campaign } = await api.post('/campaigns', { name: campaignName.trim() });
      const form = new FormData();
      form.append('file', file);
      form.append('campaign_id', campaign.id);
      await api.post('/debtors/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess({ id: campaign.id });
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(msg ?? 'UPLOAD FAILED. CHECK API AND TRY AGAIN.');
    } finally {
      setUploading(false);
    }
  }

  if (success) {
    return (
      <div className="page-fade flex flex-col items-center justify-center min-h-[60vh] gap-6 px-6">
        <div className="border border-[#39ff14] p-8 text-center max-w-md w-full">
          <p className="text-[9px] tracking-widest uppercase text-neutral-500 mb-2">[SUCCESS]</p>
          <p className="text-[#39ff14] glow text-2xl font-bold mb-1">CAMPAIGN CREATED</p>
          <p className="text-neutral-500 text-xs mt-3 mb-6 tracking-wider">
            ID: <span className="text-white">{success.id}</span>
          </p>
          <button
            onClick={() => navigate('/')}
            className="border border-[#39ff14] text-[#39ff14] text-xs tracking-widest uppercase px-6 py-2 hover:bg-[#39ff14] hover:text-black transition-colors font-bold"
          >
            GO TO DASHBOARD
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-fade flex flex-col items-center justify-start min-h-[60vh] gap-8 px-6 py-12 max-w-3xl mx-auto">
      {/* Heading */}
      <div className="text-center">
        <span className="text-[9px] tracking-widest uppercase text-neutral-600 border border-neutral-700 px-2 py-0.5">
          [UPLOAD]
        </span>
        <h1 className="mt-3 text-3xl font-bold uppercase tracking-widest text-white">
          Upload Debtor List
        </h1>
        <p className="mt-2 text-xs text-neutral-500 tracking-widest">
          CSV MUST INCLUDE: {REQUIRED_COLS.map(c => c.toUpperCase()).join(' · ')}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="w-full border border-red-500 bg-red-950/20 text-red-400 text-xs tracking-widest p-4">
          {error}
        </div>
      )}

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`w-full border-2 border-dashed p-12 text-center cursor-pointer transition-colors ${
          dragging
            ? 'border-[#39ff14] bg-[rgba(57,255,20,0.06)]'
            : 'border-[rgba(57,255,20,0.3)] hover:border-[rgba(57,255,20,0.6)] hover:bg-[rgba(57,255,20,0.03)]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={e => e.target.files?.[0] && parseFile(e.target.files[0])}
        />
        <div className="text-4xl mb-4 text-[rgba(57,255,20,0.4)]">▼</div>
        {file ? (
          <p className="text-[#39ff14] text-xs tracking-widest font-bold">{file.name}</p>
        ) : (
          <>
            <p className="text-neutral-400 text-xs tracking-widest">DROP CSV HERE OR CLICK TO BROWSE</p>
            <p className="text-neutral-700 text-[10px] tracking-widest mt-1">SUPPORTS .CSV FILES ONLY</p>
          </>
        )}
      </div>

      {/* Preview table */}
      {preview.length > 0 && (
        <div className="w-full">
          <p className="text-[9px] tracking-widest uppercase text-neutral-500 mb-2">PREVIEW (FIRST 5 ROWS)</p>
          <div className="overflow-x-auto border border-[rgba(57,255,20,0.12)]">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[rgba(57,255,20,0.15)]">
                  {headers.map(h => (
                    <th key={h} className="text-left text-[9px] tracking-widest uppercase text-neutral-500 px-3 py-2 font-normal whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i} className="border-b border-[rgba(255,255,255,0.04)]">
                    {headers.map(h => (
                      <td key={h} className="px-3 py-2 text-neutral-300 whitespace-nowrap">{row[h]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Campaign name input */}
      <div className="w-full">
        <label className="block text-[9px] tracking-widest uppercase text-neutral-500 mb-2">
          Campaign Name
        </label>
        <input
          type="text"
          value={campaignName}
          onChange={e => setCampaignName(e.target.value)}
          placeholder="e.g. Q2 COLLECTIONS BATCH"
          className="w-full bg-black border border-[rgba(57,255,20,0.25)] text-white text-xs tracking-widest p-3 outline-none focus:border-[#39ff14] transition-colors placeholder:text-neutral-700 font-mono"
        />
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={uploading || !file}
        className="w-full bg-[#39ff14] text-black text-xs tracking-widest uppercase py-3 font-bold hover:bg-[rgba(57,255,20,0.85)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {uploading ? 'UPLOADING...' : 'CREATE CAMPAIGN + UPLOAD'}
      </button>
    </div>
  );
}
