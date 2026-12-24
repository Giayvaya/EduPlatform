import { useState } from 'react'
import { EditIcon, TrashIcon } from './ClassroomIcons'
import './LessonNotes.css'

export default function LessonNotes({
  lessonTitle,
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) {
  const [draftText, setDraftText] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')

  const handleCreateSubmit = (event) => {
    event.preventDefault()
    const trimmed = draftText.trim()
    if (!trimmed) return
    onAddNote(trimmed)
    setDraftText('')
  }

  const handleStartEdit = (note) => {
    setEditingId(note.id)
    setEditingText(note.content)
  }

  const handleSaveEdit = (noteId) => {
    const trimmed = editingText.trim()
    if (!trimmed) return
    onUpdateNote(noteId, trimmed)
    setEditingId(null)
    setEditingText('')
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingText('')
  }

  return (
    <section className="classroom-panel" aria-labelledby="lesson-notes-heading">
      <div className="classroom-panel__header">
        <div>
          <h2 id="lesson-notes-heading" className="classroom-panel__title">
            Personal Lesson Notes
          </h2>
          <p className="classroom-panel__subtitle">
            Saved locally in your browser for &ldquo;{lessonTitle}&rdquo;.
          </p>
        </div>
        <span className="classroom-panel__badge classroom-panel__badge--peach">
          {notes.length} {notes.length === 1 ? 'note' : 'notes'}
        </span>
      </div>

      {/* New Note Form */}
      <form className="notes-form" onSubmit={handleCreateSubmit}>
        <label htmlFor="lesson-note-input" className="notes-form__label">
          Add a note for this lesson
        </label>
        <textarea
          id="lesson-note-input"
          className="notes-form__textarea"
          rows={3}
          placeholder="Write key takeaways, questions, or reminders for this lesson..."
          value={draftText}
          onChange={(event) => setDraftText(event.target.value)}
        />
        <div className="notes-form__actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!draftText.trim()}
          >
            Save Note
          </button>
        </div>
      </form>

      {/* Saved Notes List */}
      {notes.length > 0 ? (
        <ul className="notes-list">
          {notes.map((note) => {
            const isEditing = editingId === note.id

            return (
              <li key={note.id} className="note-item">
                {isEditing ? (
                  <div className="note-item__edit-box">
                    <textarea
                      className="notes-form__textarea"
                      rows={3}
                      value={editingText}
                      onChange={(event) => setEditingText(event.target.value)}
                      aria-label="Edit lesson note"
                    />
                    <div className="note-item__edit-actions">
                      <button
                        type="button"
                        className="btn btn-secondary note-item__small-btn"
                        onClick={handleCancelEdit}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary note-item__small-btn"
                        onClick={() => handleSaveEdit(note.id)}
                        disabled={!editingText.trim()}
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="note-item__content">{note.content}</p>
                    <div className="note-item__footer">
                      <span className="note-item__time">
                        Saved {note.updatedAt}
                      </span>
                      <div className="note-item__controls">
                        <button
                          type="button"
                          className="note-item__action-btn"
                          onClick={() => handleStartEdit(note)}
                        >
                          <EditIcon size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="note-item__action-btn note-item__action-btn--delete"
                          onClick={() => onDeleteNote(note.id)}
                        >
                          <TrashIcon size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="notes-empty">
          No notes saved for this lesson yet. Write your first note above to
          keep track of important ideas.
        </p>
      )}
    </section>
  )
}
