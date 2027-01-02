import { useEffect, useRef } from 'react'
import { findAnnouncementCategory } from '../../data/announcementsData'
import { L, useLang } from '../../lib/lang'
import { CloseIcon, InfoIcon } from '../Icons'
import { CategoryIcon, PinIcon } from './AnnouncementIcons'
import './AnnouncementModal.css'

const TEXT = {
  pinned: L('အရေးကြီး (Pinned)', 'Pinned', '고정'),
  demo: L('နမူနာ ကြေညာချက်', 'Demo Announcement', '예시 공지'),
  close: L('ပိတ်ရန်', 'Close', '닫기'),
  highlights: L('အဓိက အချက်များ', 'Key Highlights', '주요 내용'),
  demoNote: L(
    'ဒါက ကျောင်းသား ကြေညာချက် စာမျက်နှာအတွက် နမူနာ ကြေညာချက်သာ ဖြစ်ပါတယ်။',
    'This is a demonstration announcement created for student preview purposes.',
    '학생 화면 미리보기를 위한 예시 공지사항입니다.',
  ),
}

export default function AnnouncementModal({ announcement, onClose }) {
  const { t, date } = useLang()
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (announcement && !dialog.open) {
      dialog.showModal()
    } else if (!announcement && dialog.open) {
      dialog.close()
    }
  }, [announcement])

  if (!announcement) return null

  const cat = findAnnouncementCategory(announcement.category)

  return (
    <dialog
      ref={dialogRef}
      className="ann-modal"
      aria-labelledby="ann-modal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close()
      }}
    >
      <div className={`ann-modal__panel ann-modal__panel--${announcement.category}`}>
        <div className="ann-modal__header">
          <div className="ann-modal__badges">
            <span className={`ann-cat-pill ann-cat-pill--${announcement.category}`}>
              <CategoryIcon category={announcement.category} size={14} />
              <span>{t(cat.label)}</span>
            </span>
            {announcement.pinned && (
              <span className="ann-pin-badge">
                <PinIcon size={13} />
                <span>{t(TEXT.pinned)}</span>
              </span>
            )}
            <span className="ann-modal__demo-tag">{t(TEXT.demo)}</span>
          </div>

          <button
            type="button"
            className="ann-modal__close"
            onClick={() => dialogRef.current?.close()}
            aria-label={t(TEXT.close)}
          >
            <CloseIcon size={19} />
          </button>
        </div>

        <h2 id="ann-modal-title" className="ann-modal__title">
          {t(announcement.title)}
        </h2>

        <p className="ann-modal__meta">
          <strong>{t(announcement.author)}</strong> ·{' '}
          <span>{date(announcement.publishedAt)}</span>
        </p>

        <div className="ann-modal__body">
          {announcement.body.map((paragraph, index) => (
            <p key={index}>{t(paragraph)}</p>
          ))}
        </div>

        {announcement.highlights?.length > 0 && (
          <div className="ann-modal__highlights">
            <h3>{t(TEXT.highlights)}</h3>
            <ul>
              {announcement.highlights.map((item, idx) => (
                <li key={idx}>
                  <span
                    className={`ann-modal__bullet ann-modal__bullet--${announcement.category}`}
                    aria-hidden="true"
                  />
                  <span>{t(item)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="ann-modal__notice" role="note">
          <InfoIcon size={16} />
          <span>{t(TEXT.demoNote)}</span>
        </div>

        <div className="ann-modal__footer">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => dialogRef.current?.close()}
          >
            {t(TEXT.close)}
          </button>
        </div>
      </div>
    </dialog>
  )
}
