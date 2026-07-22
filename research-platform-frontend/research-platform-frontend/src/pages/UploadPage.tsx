/**
 * Upload Research Page — Scientist only
 * Full document ingestion with drag-and-drop, entity preview, job tracking
 */
import { useState, useRef } from 'react'
import { AppShell } from '@/components/AppShell'
import { EntityTag } from '@/components/EntityTag'
import { uploadDocument, getDocumentJob } from '@/services/api'
import type { IngestJob } from '@/types'
import {
  Upload, FileText, CircleCheck, CircleAlert,
  RefreshCw, Clock, Layers,
} from 'lucide-react'
import clsx from 'clsx'

interface UploadRecord {
  file: File
  job: IngestJob | null
  error: string | null
  uploading: boolean
}

const ACCEPT = '.pdf,.txt,.docx'
const STATUS_STYLE: Record<string, { bg: string; color: string; icon: typeof CircleCheck }> = {
  done:       { bg: '#e0f2f2', color: '#0d7377', icon: CircleCheck },
  failed:     { bg: '#fee2e2', color: '#b91c1c', icon: CircleAlert },
  queued:     { bg: '#fef3c7', color: '#92600a', icon: Clock },
  processing: { bg: '#fef3c7', color: '#92600a', icon: Clock },
}

export default function UploadPage() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [records, setRecords] = useState<UploadRecord[]>([])
  const [dragging, setDragging] = useState(false)

  async function processFiles(files: FileList | File[]) {
    const arr = Array.from(files)
    // Add pending entries
    const pending: UploadRecord[] = arr.map((f) => ({ file: f, job: null, error: null, uploading: true }))
    setRecords((prev) => [...pending, ...prev])

    for (let i = 0; i < arr.length; i++) {
      const file = arr[i]
      try {
        const job = await uploadDocument(file)
        setRecords((prev) => prev.map((r) =>
          r.file === file ? { ...r, job, uploading: false } : r
        ))
      } catch (e) {
        setRecords((prev) => prev.map((r) =>
          r.file === file
            ? { ...r, error: e instanceof Error ? e.message : 'Upload failed', uploading: false }
            : r
        ))
      }
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files.length) processFiles(e.dataTransfer.files)
  }

  async function refreshJob(record: UploadRecord) {
    if (!record.job) return
    try {
      const updated = await getDocumentJob(record.job.job_id)
      setRecords((prev) => prev.map((r) =>
        r.job?.job_id === updated.job_id ? { ...r, job: updated } : r
      ))
    } catch { /* ignore */ }
  }

  function removeRecord(idx: number) {
    setRecords((prev) => prev.filter((_, i) => i !== idx))
  }

  const totalDone = records.filter((r) => r.job?.status === 'done').length
  const totalEntities = records.reduce((sum, r) => sum + (r.job?.extracted_entities.length ?? 0), 0)

  return (
    <AppShell eyebrow="Scientist · Lab" title="Upload Research Papers">
      {/* Stats bar */}
      {records.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-5 animate-fade-in">
          {[
            { label: 'Files Uploaded', value: records.length,  icon: FileText, color: '#0d7377' },
            { label: 'Successfully Indexed', value: totalDone, icon: CircleCheck, color: '#0d7377' },
            { label: 'Entities Extracted', value: totalEntities, icon: Layers, color: '#92600a' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card p-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl shrink-0"
                style={{ background: `${color}12`, border: `1.5px solid ${color}25` }}>
                <Icon size={16} style={{ color }}/>
              </div>
              <div>
                <div style={{ fontFamily: 'Inter', fontSize: '1.5rem', fontWeight: 800, color: '#111827', lineHeight: 1 }}>{value}</div>
                <div style={{ fontFamily: 'Inter', fontSize: '0.75rem', fontWeight: 500, color: '#6b7280', marginTop: '2px' }}>{label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Drop zone */}
      <div
        className={clsx(
          'border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all mb-5',
          dragging ? 'border-teal bg-teal-soft/30 scale-[1.01]' : 'border-line hover:border-teal hover:bg-teal-soft/10'
        )}
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl mx-auto mb-4"
          style={{ background: dragging ? '#e0f2f2' : '#f4f5f7', border: `2px solid ${dragging ? '#0d7377' : '#e2e4e9'}` }}>
          <Upload size={26} style={{ color: dragging ? '#0d7377' : '#9ca3af' }}/>
        </div>
        <p style={{ fontFamily: 'Inter', fontSize: '1.0625rem', fontWeight: 700, color: '#111827', marginBottom: '6px' }}>
          {dragging ? 'Release to upload' : 'Drag & drop research papers here'}
        </p>
        <p style={{ fontFamily: 'Inter', fontSize: '0.875rem', color: '#6b7280', marginBottom: '16px' }}>
          or click to browse your files
        </p>
        <div className="flex justify-center gap-2">
          {['PDF', 'TXT', 'DOCX'].map((fmt) => (
            <span key={fmt} className="badge badge-org">{fmt}</span>
          ))}
        </div>
        <p style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.625rem', color: '#9ca3af', marginTop: '12px' }}>
          Papers are auto-indexed, entity-extracted, and added to your knowledge graph
        </p>
      </div>
      <input ref={fileRef} type="file" accept={ACCEPT} multiple className="hidden"
        onChange={(e) => { if (e.target.files) processFiles(e.target.files); e.target.value = '' }}/>

      {/* Upload records */}
      {records.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 style={{ fontFamily: 'Inter', fontSize: '1rem', fontWeight: 700, color: '#111827' }}>
              Uploaded Papers ({records.length})
            </h2>
            <button onClick={() => setRecords([])} className="btn btn-ghost btn-sm text-rust">
              Clear all
            </button>
          </div>

          <div className="space-y-3">
            {records.map((rec, idx) => {
              const style = rec.job
                ? STATUS_STYLE[rec.job.status] ?? STATUS_STYLE.queued
                : rec.error
                  ? STATUS_STYLE.failed
                  : STATUS_STYLE.queued
              const StatusIcon = style.icon

              return (
                <div key={idx} className="rounded-xl border border-line p-4 animate-fade-in">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {/* File icon */}
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl shrink-0"
                        style={{ background: style.bg, border: `1.5px solid ${style.color}30` }}>
                        {rec.uploading
                          ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-teal/30 border-t-teal"/>
                          : <StatusIcon size={16} style={{ color: style.color }}/>
                        }
                      </div>

                      <div className="min-w-0 flex-1">
                        <div style={{ fontFamily: 'Inter', fontSize: '0.875rem', fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {rec.file.name}
                        </div>
                        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.6rem', color: '#9ca3af', marginTop: '2px' }}>
                          {(rec.file.size / 1024).toFixed(1)} KB
                          {rec.job && ` · Job: ${rec.job.job_id}`}
                        </div>

                        {/* Status badge */}
                        <div className="mt-2 flex items-center gap-2 flex-wrap">
                          {rec.uploading && (
                            <span className="badge badge-gene">Processing…</span>
                          )}
                          {rec.job && !rec.uploading && (
                            <span className="badge" style={{ background: style.bg, color: style.color, borderColor: `${style.color}40` }}>
                              {rec.job.status}
                            </span>
                          )}
                          {rec.error && (
                            <span className="badge badge-disease">{rec.error}</span>
                          )}

                          {/* Extracted entities */}
                          {rec.job?.extracted_entities && rec.job.extracted_entities.length > 0 && (
                            <>
                              <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', color: '#9ca3af' }}>
                                {rec.job.extracted_entities.length} entities:
                              </span>
                              {rec.job.extracted_entities.slice(0, 5).map((e) => (
                                <EntityTag key={e.label} label={e.label} kind={e.kind}/>
                              ))}
                              {rec.job.extracted_entities.length > 5 && (
                                <span style={{ fontFamily: 'IBM Plex Mono', fontSize: '0.575rem', color: '#9ca3af' }}>
                                  +{rec.job.extracted_entities.length - 5} more
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {rec.job && rec.job.status === 'processing' && (
                        <button onClick={() => refreshJob(rec)} className="btn btn-secondary btn-sm">
                          <RefreshCw size={11}/> Refresh
                        </button>
                      )}
                      <button onClick={() => removeRecord(idx)} className="btn btn-ghost btn-sm text-rust p-1.5">
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Info panel */}
      <div className="mt-5 grid grid-cols-3 gap-4">
        {[
          { title: 'Automatic Indexing',     body: 'Papers are parsed, entities extracted, and added to the shared search index instantly.',  icon: FileText, color: '#0d7377' },
          { title: 'Knowledge Graph Update', body: 'Extracted entities are linked in the knowledge graph, revealing new connections.',          icon: Layers, color: '#6d28d9' },
          { title: 'NER Entity Extraction',  body: 'Diseases, drugs, genes, and organizations are identified using pattern recognition.',       icon: CircleCheck, color: '#92600a' },
        ].map(({ title, body, icon: Icon, color }) => (
          <div key={title} className="card p-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl mb-3"
              style={{ background: `${color}12`, border: `1.5px solid ${color}25` }}>
              <Icon size={15} style={{ color }}/>
            </div>
            <div style={{ fontFamily: 'Inter', fontSize: '0.875rem', fontWeight: 700, color: '#111827', marginBottom: '6px' }}>{title}</div>
            <p style={{ fontFamily: 'Inter', fontSize: '0.8125rem', color: '#6b7280', lineHeight: 1.6 }}>{body}</p>
          </div>
        ))}
      </div>
    </AppShell>
  )
}
