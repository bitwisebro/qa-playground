import { useState, type FormEvent } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'
import { useStoredState } from '../../core/useStoredState'

type Filter = 'all' | 'active' | 'done'

interface Note {
  id: number
  title: string
  done: boolean
}

const STORAGE_KEY = 'crud-notes'

const SEED: Note[] = [
  { id: 1, title: 'Draft release checklist', done: false },
  { id: 2, title: 'Verify login redirect', done: true },
  { id: 3, title: 'Triage flaky checkout test', done: false },
  { id: 4, title: 'Write API contract tests', done: true },
]

const CONTRACT: ContractRow[] = [
  {
    subject: 'Create',
    rule: 'A note needs a non-empty title after trimming; new notes go first',
    expected: 'Enter a title. Newest note carries the next sequential id',
  },
  {
    subject: 'Filters',
    rule: 'All, Active and Done counts are derived from the same list',
    expected: 'Toggling one note changes two filter counts',
  },
  {
    subject: 'Inline edit',
    rule: 'Saving a title writes to storage; an empty title is rejected',
    expected: 'Enter a title.',
  },
  {
    subject: 'Delete and undo',
    rule: 'Delete is single step undo and restores the note in its old position',
    expected: 'note-undo-banner is replaced after the next action',
  },
  {
    subject: 'Empty states',
    rule: 'Each filter has its own empty message',
    expected: 'No notes yet. / No active notes. / Nothing completed yet.',
  },
  {
    subject: 'Persistence',
    rule: 'The whole list is stored under one key',
    expected: 'qap:data:crud-notes',
  },
]

function emptyMessage(filter: Filter): string {
  if (filter === 'active') return 'No active notes. Every note is done.'
  if (filter === 'done') return 'Nothing completed yet.'
  return 'No notes yet. Add the first one above.'
}

export function CrudLab() {
  const [notes, setNotes] = useStoredState<Note[]>(STORAGE_KEY, () => SEED)
  const [filter, setFilter] = useState<Filter>('all')
  const [title, setTitle] = useState('')
  const [createError, setCreateError] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [editError, setEditError] = useState('')
  const [undo, setUndo] = useState<{ note: Note; index: number } | null>(null)

  const counts = {
    all: notes.length,
    active: notes.filter((note) => !note.done).length,
    done: notes.filter((note) => note.done).length,
  }

  const visible = notes.filter((note) => {
    if (filter === 'active') return !note.done
    if (filter === 'done') return note.done
    return true
  })

  function nextId(): number {
    return notes.reduce((highest, note) => Math.max(highest, note.id), 0) + 1
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (trimmed.length === 0) {
      setCreateError('Enter a title.')
      return
    }
    const note: Note = { id: nextId(), title: trimmed, done: false }
    setNotes([note, ...notes])
    setTitle('')
    setCreateError('')
    setUndo(null)
  }

  function toggleDone(id: number) {
    setNotes(notes.map((note) => (note.id === id ? { ...note, done: !note.done } : note)))
    setUndo(null)
  }

  function startEdit(note: Note) {
    setEditingId(note.id)
    setDraft(note.title)
    setEditError('')
  }

  function saveEdit(id: number) {
    const trimmed = draft.trim()
    if (trimmed.length === 0) {
      setEditError('Enter a title.')
      return
    }
    setNotes(notes.map((note) => (note.id === id ? { ...note, title: trimmed } : note)))
    setEditingId(null)
    setEditError('')
    setUndo(null)
  }

  function deleteNote(id: number) {
    const index = notes.findIndex((note) => note.id === id)
    const note = notes[index]
    if (note === undefined) return
    setNotes(notes.filter((entry) => entry.id !== id))
    setEditingId(null)
    setUndo({ note, index })
  }

  function undoDelete() {
    if (undo === null) return
    const copy = [...notes]
    copy.splice(Math.min(undo.index, copy.length), 0, undo.note)
    setNotes(copy)
    setUndo(null)
  }

  return (
    <ModulePage
      slug="crud"
      title="CRUD App"
      summary="Create, read, update and delete notes with filters, inline editing, single step undo, per-filter empty states and persistence. Four notes are seeded, so a fresh run always starts from the same list."
      contract={CONTRACT}
    >
      <div className="crud-layout">
        <section className="panel" aria-labelledby="crud-create-heading">
          <div className="panel-head">
            <h2 id="crud-create-heading">New note</h2>
          </div>
          <form className="form" noValidate onSubmit={handleCreate}>
            <div className="field">
              <label className="field-label" htmlFor="note-title">
                Title
              </label>
              <input
                id="note-title"
                name="title"
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value)
                  if (createError !== '') setCreateError('')
                }}
                aria-invalid={createError !== '' ? true : undefined}
                aria-describedby={createError !== '' ? 'note-title-error' : undefined}
                data-testid="note-form-title"
              />
              {createError !== '' && (
                <p className="field-error" id="note-title-error" data-testid="note-error-title">
                  {createError}
                </p>
              )}
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" data-testid="note-form-submit">
                Add note
              </button>
            </div>
          </form>

          {undo !== null && (
            <div className="notice notice-info undo-banner" data-testid="note-undo-banner">
              <span>Deleted &ldquo;{undo.note.title}&rdquo;.</span>
              <button
                type="button"
                className="btn btn-quiet btn-small"
                onClick={undoDelete}
                data-testid="note-undo"
              >
                Undo
              </button>
            </div>
          )}
        </section>

        <section className="panel" aria-labelledby="crud-list-heading">
          <div className="panel-head">
            <h2 id="crud-list-heading">Notes</h2>
            <span className="mono small" data-testid="note-total">
              {notes.length} total
            </span>
          </div>

          <div className="segmented" role="group" aria-label="Filter notes">
            {(['all', 'active', 'done'] as Filter[]).map((entry) => (
              <button
                key={entry}
                type="button"
                className={`btn ${filter === entry ? 'btn-primary' : 'btn-secondary'} btn-small`}
                aria-pressed={filter === entry}
                onClick={() => setFilter(entry)}
                data-testid={`filter-${entry}`}
              >
                {entry === 'all' ? 'All' : entry === 'active' ? 'Active' : 'Done'} ({counts[entry]})
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <p className="empty-state" data-testid="notes-empty">
              {emptyMessage(filter)}
            </p>
          ) : (
            <ul className="note-list" data-testid="notes-list">
              {visible.map((note) => (
                <li className="note-item" key={note.id} data-testid="note-item" data-note-id={note.id}>
                  <input
                    type="checkbox"
                    checked={note.done}
                    onChange={() => toggleDone(note.id)}
                    aria-label={`Mark ${note.title} as done`}
                    data-testid={`note-toggle-${note.id}`}
                  />
                  <div className="note-body">
                    {editingId === note.id ? (
                      <div className="note-edit">
                        <label className="visually-hidden" htmlFor={`note-edit-input-${note.id}`}>
                          Edit title for note {note.id}
                        </label>
                        <input
                          id={`note-edit-input-${note.id}`}
                          type="text"
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          data-testid={`note-edit-input-${note.id}`}
                        />
                        <button
                          type="button"
                          className="btn btn-primary btn-small"
                          onClick={() => saveEdit(note.id)}
                          data-testid={`note-edit-save-${note.id}`}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-small"
                          onClick={() => {
                            setEditingId(null)
                            setEditError('')
                          }}
                          data-testid={`note-edit-cancel-${note.id}`}
                        >
                          Cancel
                        </button>
                        {editError !== '' && (
                          <span className="field-error" data-testid="note-edit-error">
                            {editError}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span
                        className={`note-title ${note.done ? 'note-done' : ''}`}
                        data-testid={`note-title-${note.id}`}
                      >
                        {note.title}
                      </span>
                    )}
                    <span className="note-meta mono">id {note.id}</span>
                  </div>
                  <div className="note-actions">
                    <button
                      type="button"
                      className="btn btn-quiet btn-small"
                      onClick={() => startEdit(note)}
                      data-testid={`note-edit-${note.id}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-quiet btn-small"
                      onClick={() => deleteNote(note.id)}
                      data-testid={`note-delete-${note.id}`}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </ModulePage>
  )
}
