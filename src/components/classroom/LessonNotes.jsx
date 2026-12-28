import { useState } from 'react'
import { L, fill, useLang } from '../../lib/lang'
import { EditIcon, TrashIcon } from './ClassroomIcons'
import './LessonNotes.css'

const TEXT = {
  title: L('ကိုယ်ပိုင် မှတ်စု', 'My lesson notes', '내 강의 노트'),
  subtitle: L(
    '“{lesson}” အတွက် ရေးတဲ့ မှတ်စုကို ဒီဘရောက်ဇာထဲမှာပဲ သိမ်းထားပါတယ်။',
    'Your notes for “{lesson}” are saved only in this browser.',
    '“{lesson}” 노트는 이 브라우저에만 저장됩니다.',
  ),
  count: L('မှတ်စု {count} ခု', 'Notes: {count}', '노트 {count}개'),
  add: L('ဒီသင်ခန်းစာအတွက် မှတ်စုရေးရန်', 'Add a note for this lesson', '이 강의에 노트 쓰기'),
  placeholder: L(
    'အရေးကြီးတဲ့အချက်၊ မေးချင်တာ ဒါမှမဟုတ် မမေ့ချင်တာကို ရေးထားပါ',
    'Write down key points, questions or things to remember',
    '핵심 내용, 궁금한 점, 기억할 것을 적어 보세요',
  ),
  save: L('မှတ်စု သိမ်းရန်', 'Save note', '노트 저장'),
  editLabel: L('မှတ်စု ပြင်ရန်', 'Edit note', '노트 수정'),
  cancel: L('မပြင်တော့ဘူး', 'Cancel', '취소'),
  saveChanges: L('ပြင်ထားတာ သိမ်းရန်', 'Save changes', '수정 내용 저장'),
  saved: L('{date} မှာ သိမ်းထားပါတယ်', 'Saved {date}', '{date} 저장'),
  edit: L('ပြင်ရန်', 'Edit', '수정'),
  remove: L('ဖျက်ရန်', 'Delete', '삭제'),
  empty: L(
    'ဒီသင်ခန်းစာအတွက် မှတ်စု မရှိသေးပါဘူး။ အရေးကြီးတဲ့ အချက်တွေ မမေ့အောင် အပေါ်မှာ ရေးထားနိုင်ပါတယ်။',
    'You have no notes for this lesson yet. Write your first one above to keep track of the important points.',
    '아직 이 강의에 쓴 노트가 없습니다. 위에 첫 노트를 쓰고 중요한 내용을 정리해 보세요.',
  ),
}

export default function LessonNotes({
  lessonTitle,
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) {
  const { t, n, date } = useLang()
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
            {t(TEXT.title)}
          </h2>
          <p className="classroom-panel__subtitle">
            {fill(t(TEXT.subtitle), { lesson: t(lessonTitle) })}
          </p>
        </div>
        <span className="classroom-panel__badge classroom-panel__badge--peach">
          {fill(t(TEXT.count), { count: n(notes.length) })}
        </span>
      </div>

      {/* New Note Form */}
      <form className="notes-form" onSubmit={handleCreateSubmit}>
        <label htmlFor="lesson-note-input" className="notes-form__label">
          {t(TEXT.add)}
        </label>
        <textarea
          id="lesson-note-input"
          className="notes-form__textarea"
          rows={3}
          placeholder={t(TEXT.placeholder)}
          value={draftText}
          onChange={(event) => setDraftText(event.target.value)}
        />
        <div className="notes-form__actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!draftText.trim()}
          >
            {t(TEXT.save)}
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
                      aria-label={t(TEXT.editLabel)}
                    />
                    <div className="note-item__edit-actions">
                      <button
                        type="button"
                        className="btn btn-secondary note-item__small-btn"
                        onClick={handleCancelEdit}
                      >
                        {t(TEXT.cancel)}
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary note-item__small-btn"
                        onClick={() => handleSaveEdit(note.id)}
                        disabled={!editingText.trim()}
                      >
                        {t(TEXT.saveChanges)}
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="note-item__content">{note.content}</p>
                    <div className="note-item__footer">
                      <span className="note-item__time">
                        {fill(t(TEXT.saved), { date: date(note.updatedAt) })}
                      </span>
                      <div className="note-item__controls">
                        <button
                          type="button"
                          className="note-item__action-btn"
                          onClick={() => handleStartEdit(note)}
                        >
                          <EditIcon size={14} />
                          <span>{t(TEXT.edit)}</span>
                        </button>
                        <button
                          type="button"
                          className="note-item__action-btn note-item__action-btn--delete"
                          onClick={() => onDeleteNote(note.id)}
                        >
                          <TrashIcon size={14} />
                          <span>{t(TEXT.remove)}</span>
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
        <p className="notes-empty">{t(TEXT.empty)}</p>
      )}
    </section>
  )
}
