import { findAnnouncementCategory } from '../../data/announcementsData'
import { L, useLang } from '../../lib/lang'
import { ArrowRightIcon } from '../Icons'
import { CheckCircleIcon } from '../dashboard/DashboardIcons'
import { CategoryIcon, PinIcon } from './AnnouncementIcons'
import './AnnouncementCard.css'

const TEXT = {
  pinned: L('အရေးကြီး (Pinned)', 'Pinned', '고정'),
  unread: L('အသစ်', 'Unread', '안 읽음'),
  read: L('ဖတ်ပြီး', 'Read', '읽음'),
  readMore: L('အပြည့်အစုံ ဖတ်ရန်', 'Read details', '자세히 보기'),
}

export default function AnnouncementCard({
  announcement,
  isRead,
  onOpen,
}) {
  const { t, date } = useLang()
  const cat = findAnnouncementCategory(announcement.category)

  return (
    <article
      className={`ann-card ann-card--${announcement.category} ${
        announcement.pinned ? 'ann-card--pinned' : ''
      } ${isRead ? 'ann-card--read' : 'ann-card--unread'}`}
    >
      <button
        type="button"
        className="ann-card__trigger"
        onClick={() => onOpen(announcement)}
      >
        <div className="ann-card__top">
          <div className="ann-card__badges">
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
          </div>

          <span
            className={`ann-status ${
              isRead ? 'ann-status--read' : 'ann-status--unread'
            }`}
          >
            {isRead ? (
              <>
                <CheckCircleIcon size={14} />
                <span>{t(TEXT.read)}</span>
              </>
            ) : (
              <>
                <span className="ann-unread-dot" aria-hidden="true" />
                <span>{t(TEXT.unread)}</span>
              </>
            )}
          </span>
        </div>

        <div className="ann-card__body">
          <span
            className={`ann-card__icon-box ann-card__icon-box--${announcement.category}`}
            aria-hidden="true"
          >
            <CategoryIcon category={announcement.category} size={22} />
          </span>

          <div className="ann-card__text">
            <h3 className="ann-card__title">{t(announcement.title)}</h3>
            <p className="ann-card__summary">{t(announcement.summary)}</p>
          </div>
        </div>

        <div className="ann-card__footer">
          <span className="ann-card__date">{date(announcement.publishedAt)}</span>
          <span className="ann-card__cta">
            <span>{t(TEXT.readMore)}</span>
            <ArrowRightIcon size={15} />
          </span>
        </div>
      </button>
    </article>
  )
}
