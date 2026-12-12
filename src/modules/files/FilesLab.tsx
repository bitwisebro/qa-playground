import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'

const MAX_BYTES = 512 * 1024
const ALLOWED_TYPES = ['image/png', 'image/jpeg']

const STOCK_ROWS = [
  { sku: 'SKU-0001', name: 'Compact Keyboard', stock: 42 },
  { sku: 'SKU-0002', name: 'Rugged Docking Station', stock: 8 },
  { sku: 'SKU-0003', name: 'Modular Monitor Arm', stock: 0 },
  { sku: 'SKU-0004', name: 'Silent Cable Kit', stock: 117 },
  { sku: 'SKU-0005', name: 'Portable Test Runner', stock: 15 },
]

const PAYLOAD = '{"event":"qa-playground","ok":true,"items":5}'

const CONTRACT: ContractRow[] = [
  {
    subject: 'Upload type',
    rule: 'Only image/png and image/jpeg are accepted',
    expected: 'Choose a PNG or JPEG image.',
  },
  {
    subject: 'Upload size',
    rule: 'The file must be 512 KB or smaller',
    expected: 'File must be 512 KB or smaller.',
  },
  {
    subject: 'Preview',
    rule: 'A valid image shows its name, size and a preview',
    expected: 'file-name, file-size and file-preview are visible',
  },
  {
    subject: 'Remove',
    rule: 'Removing clears the preview, the name and the input value',
    expected: 'file-input has no files after file-remove',
  },
  {
    subject: 'CSV export',
    rule: 'Downloads stock-report.csv with a fixed header row',
    expected: 'sku,name,stock',
  },
  {
    subject: 'JSON export',
    rule: 'Downloads stock-report.json with five rows',
    expected: 'The parsed array has five entries',
  },
  {
    subject: 'Clipboard',
    rule: 'The sample payload is copied verbatim',
    expected: 'copy-status reads Copied to clipboard.',
  },
]

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`
  return `${(bytes / 1024).toFixed(1)} KB`
}

function triggerDownload(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function FilesLab() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [copyStatus, setCopyStatus] = useState('Nothing copied yet.')

  useEffect(
    () => () => {
      if (preview !== null) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  function resetInput() {
    if (inputRef.current !== null) {
      inputRef.current.value = ''
    }
  }

  function clearFile() {
    if (preview !== null) URL.revokeObjectURL(preview)
    setPreview(null)
    setFile(null)
    setError('')
    resetInput()
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    if (selected === undefined) {
      clearFile()
      return
    }

    if (!ALLOWED_TYPES.includes(selected.type)) {
      clearFile()
      setError('Choose a PNG or JPEG image.')
      return
    }

    if (selected.size > MAX_BYTES) {
      clearFile()
      setError('File must be 512 KB or smaller.')
      return
    }

    if (preview !== null) URL.revokeObjectURL(preview)
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
    setError('')
  }

  async function copyPayload() {
    try {
      await navigator.clipboard.writeText(PAYLOAD)
      setCopyStatus('Copied to clipboard.')
    } catch {
      setCopyStatus('Clipboard permission was denied.')
    }
  }

  return (
    <ModulePage
      slug="files"
      title="Files and Data"
      summary="Upload an image with type and size validation, then export CSV, export JSON and copy a payload. Everything happens in the browser, so nothing is transmitted anywhere."
      contract={CONTRACT}
    >
      <div className="demo-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Image upload</h2>
            <span className="tag">PNG or JPEG, 512 KB max</span>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="file-input">
              Choose an image
            </label>
            <input
              id="file-input"
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleChange}
              aria-invalid={error !== '' ? true : undefined}
              aria-describedby={error !== '' ? 'file-error' : 'file-hint'}
              data-testid="file-input"
            />
            <p className="field-hint" id="file-hint">
              The validation is in the app, so a rejected file never produces a preview.
            </p>
            {error !== '' && (
              <p className="field-error" id="file-error" data-testid="file-error">
                {error}
              </p>
            )}
          </div>

          {file !== null && preview !== null && (
            <div className="file-result" data-testid="file-result">
              <p className="small" data-testid="file-name">
                {file.name}
              </p>
              <p className="mono small muted" data-testid="file-size">
                {formatSize(file.size)}
              </p>
              <img
                className="file-preview"
                src={preview}
                alt={`Preview of ${file.name}`}
                data-testid="file-preview"
              />
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={clearFile}
                  data-testid="file-remove"
                >
                  Remove file
                </button>
              </div>
            </div>
          )}

          {file === null && (
            <p className="empty-state small" data-testid="file-empty">
              No file selected. A valid image appears here with a preview.
            </p>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Downloads</h2>
          </div>
          <p className="small muted">
            Both downloads are generated in the browser from the same fixed rows.
          </p>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                triggerDownload(
                  'stock-report.csv',
                  [
                    'sku,name,stock',
                    ...STOCK_ROWS.map((row) => `${row.sku},${row.name},${row.stock}`),
                  ].join('\n'),
                  'text/csv',
                )
              }
              data-testid="download-csv"
            >
              Export CSV
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                triggerDownload(
                  'stock-report.json',
                  JSON.stringify(STOCK_ROWS, null, 2),
                  'application/json',
                )
              }
              data-testid="download-json"
            >
              Export JSON
            </button>
          </div>

          <div className="table-wrap">
            <table className="table">
              <caption className="visually-hidden">Rows included in both exports</caption>
              <thead>
                <tr>
                  <th scope="col">SKU</th>
                  <th scope="col">Name</th>
                  <th scope="col">Stock</th>
                </tr>
              </thead>
              <tbody>
                {STOCK_ROWS.map((row) => (
                  <tr key={row.sku}>
                    <td className="mono">{row.sku}</td>
                    <td>{row.name}</td>
                    <td className="mono">{row.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Clipboard</h2>
          </div>
          <p className="small muted">
            Copying needs the clipboard permission. The status text reports both success
            and refusal.
          </p>
          <pre tabIndex={0} className="code-block" data-testid="payload-text">
            <code>{PAYLOAD}</code>
          </pre>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={copyPayload}
              data-testid="copy-payload"
            >
              Copy payload
            </button>
            <span className="small" role="status" data-testid="copy-status">
              {copyStatus}
            </span>
          </div>
        </div>
      </div>
    </ModulePage>
  )
}
