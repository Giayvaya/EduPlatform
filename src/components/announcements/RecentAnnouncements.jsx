import { useState } from 'react'
import {
  countUnreadAnnouncements,
  findAnnouncementCategory,
  getSortedAnnouncements,
  loadReadAnnouncementIds,
} from '../../data/announcementsData'
import { L, useLang } from '../../lib/lang'
import { ArrowRightIcon } from '../Icons'
import { CategoryIcon, MegaphoneIcon, PinIcon } from './AnnouncementIcons'
import './RecentAnnouncements.css'

const TEXT = {
  heading: L('လတ်တလော ကြေညာချက်များ', 'Recent Announcements', '최근 공지사항'),
  unread: L('မဖတ်ရသေး', 'unread', '안 읽음'),
  viewAll: L('အားလုံး ကြည့်ရန်', 'View All', '전체 보기'),
  pinned: L('Pinned', 'Pinned', '고정'),
}

export default function RecentAnnouncements() {
  const { t, n, date } = useLang()
  const [readIds] = useState(loadReadAnnouncementIds)
  const latest = getSortedAnnouncements().slice(0, 3)
  const unreadCount = countUnreadAnnouncements(readIds)

  return (
    <section
      className="recent-ann"
      aria-labelledby="recent-announcements-heading"
    >
      <div className="recent-ann__header">
        <div className="recent-ann__title-group">
          <span className="recent-ann__header-icon" aria-hidden="true">
            <MegaphoneIcon size={18} />
          </span>
          <div>
            <h2 id="recent-announcements-heading" className="recent-ann__title">
              {t(TEXT.heading)}
            </h2>
          </div>
          {unreadCount > 0 && (
            <span className="recent-ann__unread-pill">
              {n(unreadCount)} {t(TEXT.unread)}
            </span>
          )}
        </div>

        <a className="recent-ann__view-all" href="#/announcements">
          <span>{t(TEXT.viewAll)}</span>
          <ArrowRightIcon size={15} />
        </a>
      </div>

      <ul className="recent-ann__list">
        {latest.map((item) => {
          const cat = findAnnouncementCategory(item.category)
          const isRead = readIds.includes(item.id)

          return (
            <li key={item.id}>
              <a
                className={`recent-ann__item recent-ann__item--${item.category} ${
                  isRead ? 'recent-ann__item--read' : ''
                }`}
                href={`#/announcements/${encodeURIComponent(item.id)}`}
              >
                <span
                  className={`recent-ann__icon recent-ann__icon--${item.category}`}
                  aria-hidden="true"
                >
                  <CategoryIcon category={item.category} size={17} />
                </span>

                <div className="recent-ann__body">
                  <div className="recent-ann__meta-row">
                    <span className={`ann-cat-pill ann-cat-pill--${item.category}`}>
                      {t(cat.label)}
                    </span>
                    {item.pinned && (
                      <span className="recent-ann__pin">
                        <PinIcon size={12} />
                        {t(TEXT.pinned)}
                      </span>
                    )}
                    <span className="recent-ann__date">
                      {date(item.publishedAt)}
                    </span>
                  </div>

                  <strong className="recent-ann__item-title">
                    {!isRead && (
                      <span className="recent-ann__dot" aria-hidden="true" />
                    )}
                    {t(item.title)}
                  </strong>
                  <p className="recent-ann__summary">{t(item.summary)}</p>
                </div>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
