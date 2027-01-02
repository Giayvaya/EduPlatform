import { useEffect, useMemo, useState } from 'react'
import AnnouncementCard from '../components/announcements/AnnouncementCard'
import AnnouncementModal from '../components/announcements/AnnouncementModal'
import {
  CategoryIcon,
  MegaphoneIcon,
  PinIcon,
} from '../components/announcements/AnnouncementIcons'
import { ChevronLeftIcon } from '../components/classroom/ClassroomIcons'
import { CheckCircleIcon } from '../components/dashboard/DashboardIcons'
import { InfoIcon } from '../components/Icons'
import {
  ANNOUNCEMENT_CATEGORIES,
  DEMO_ANNOUNCEMENTS,
  countUnreadAnnouncements,
  getSortedAnnouncements,
  loadReadAnnouncementIds,
  saveReadAnnouncementIds,
} from '../data/announcementsData'
import { L, useLang } from '../lib/lang'
import './AnnouncementsPage.css'

const TEXT = {
  back: L('ဒက်ရှ်ဘုတ်သို့ ပြန်ရန်', 'Back to Dashboard', '대시보드로 돌아가기'),
  eyebrow: L('ကျောင်းသား သတင်းစင်တာ', 'Student Notice Hub', '학생 소식 센터'),
  demoPill: L('နမူနာ ကြေညာချက်များ', 'Demo Content', '예시 공지'),
  title: L('ကြေညာချက်များ', 'Announcements', '공지사항'),
  subtitle: L(
    'MiriStudy ပလက်ဖောင်း သတင်းများ၊ သင်တန်းအသစ်များ၊ စာမေးပွဲ အသိပေးချက်များနှင့် လာမည့် အစီအစဉ်များကို တစ်နေရာတည်းမှာ ကြည့်ရှုပါ။',
    'Stay up to date with MiriStudy platform news, new courses, exam schedules, and upcoming student workshops.',
    'MiriStudy 플랫폼 소식, 새 강좌, 시험 일정, 학생 워크숍 안내를 한곳에서 확인하세요.',
  ),
  unreadLabel: L('မဖတ်ရသေး', 'Unread', '안 읽음'),
  allCaughtUp: L('အားလုံး ဖတ်ပြီးပါပြီ', 'All caught up', '모두 읽음'),
  markAllRead: L('အားလုံး ဖတ်ပြီးအဖြစ် မှတ်ရန်', 'Mark all as read', '모두 읽음 표시'),
  demoNotice: L(
    'အောက်ပါ ကြေညာချက်များသည် ကျောင်းသား စာမျက်နှာ စမ်းသပ်ပြသရန် နမူနာများသာ ဖြစ်ပါသည်။ ဖတ်ပြီး/မဖတ်ရသေး အခြေအနေကို သင့်ဘရောက်ဇာထဲတွင် သိမ်းဆည်းထားပါသည်။',
    'The announcements below are demonstration samples for student preview. Your read and unread status is saved locally in this browser.',
    '아래 공지사항은 시안용 예시 콘텐츠입니다. 읽음/안 읽음 상태는 이 브라우저에 저장됩니다.',
  ),
  all: L('အားလုံး', 'All', '전체'),
  unreadOnly: L('မဖတ်ရသေးတာပဲ ပြရန်', 'Unread only', '안 읽은 공지만'),
  pinnedHeading: L('အရေးကြီး ကြေညာချက်များ (Pinned)', 'Pinned Announcements', '고정 공지사항'),
  latestHeading: L('လတ်တလော အသိပေးချက်များ', 'Latest Updates', '최신 소식'),
  emptyTitle: L('ကြေညာချက် မရှိသေးပါ', 'No announcements to show', '표시할 공지사항이 없습니다'),
  emptyUnreadBody: L(
    'ဒီအမျိုးအစားထဲက ကြေညာချက်အားလုံးကို ဖတ်ပြီးပါပြီ။ ကြေညာချက်အားလုံးကို ပြန်ကြည့်ဖို့ အောက်က ခလုတ်ကို နှိပ်ပါ။',
    'You’re all caught up! Every announcement matching this filter has already been read.',
    '이 조건의 공지사항을 모두 읽으셨습니다. 전체 공지를 다시 보려면 아래 버튼을 누르세요.',
  ),
  emptyDefaultBody: L(
    'လောလောဆယ် ဒီအမျိုးအစားအတွက် ကြေညာချက် မတင်ရသေးပါ။ နောက်မှ ပြန်လည်ဝင်ကြည့်ပါ။',
    'There are no announcements in this category right now. Check back soon for new updates.',
    '현재 이 카테고리에 등록된 공지사항이 없습니다. 곧 새 소식이 올라올 예정입니다.',
  ),
  showAll: L('ကြေညာချက်အားလုံး ပြရန်', 'Show All Announcements', '전체 공지 보기'),
}

export default function AnnouncementsPage({ initialAnnouncementId = null }) {
  const { t, n } = useLang()
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [readIds, setReadIds] = useState(loadReadAnnouncementIds)
  const [activeAnnouncement, setActiveAnnouncement] = useState(() => {
    if (!initialAnnouncementId) return null
    return (
      DEMO_ANNOUNCEMENTS.find((item) => item.id === initialAnnouncementId) ??
      null
    )
  })

  // Persist read/unread state to localStorage
  useEffect(() => {
    saveReadAnnouncementIds(readIds)
  }, [readIds])

  // If opened directly via #/announcements/<id>, mark that item read
  useEffect(() => {
    if (!initialAnnouncementId) return
    const exists = DEMO_ANNOUNCEMENTS.some(
      (item) => item.id === initialAnnouncementId,
    )
    if (!exists) return
    // Sync outside synchronous effect body via microtask to satisfy strict React lint
    Promise.resolve().then(() => {
      setReadIds((prev) =>
        prev.includes(initialAnnouncementId)
          ? prev
          : [...prev, initialAnnouncementId],
      )
    })
  }, [initialAnnouncementId])

  const sortedAnnouncements = useMemo(() => getSortedAnnouncements(), [])

  const unreadCount = useMemo(
    () => countUnreadAnnouncements(readIds, sortedAnnouncements),
    [readIds, sortedAnnouncements],
  )

  const categoryCounts = useMemo(() => {
    const counts = { all: sortedAnnouncements.length }
    for (const cat of ANNOUNCEMENT_CATEGORIES) {
      counts[cat.id] = sortedAnnouncements.filter(
        (item) => item.category === cat.id,
      ).length
    }
    return counts
  }, [sortedAnnouncements])

  const filtered = useMemo(() => {
    return sortedAnnouncements.filter((item) => {
      const matchesCat =
        selectedCategory === 'all' || item.category === selectedCategory
      const matchesUnread = !unreadOnly || !readIds.includes(item.id)
      return matchesCat && matchesUnread
    })
  }, [sortedAnnouncements, selectedCategory, unreadOnly, readIds])

  const pinnedItems = useMemo(
    () => filtered.filter((item) => item.pinned),
    [filtered],
  )
  const regularItems = useMemo(
    () => filtered.filter((item) => !item.pinned),
    [filtered],
  )

  const handleOpenAnnouncement = (announcement) => {
    setActiveAnnouncement(announcement)
    setReadIds((prev) =>
      prev.includes(announcement.id) ? prev : [...prev, announcement.id],
    )
  }

  const handleMarkAllRead = () => {
    setReadIds(sortedAnnouncements.map((item) => item.id))
  }

  const handleResetFilters = () => {
    setSelectedCategory('all')
    setUnreadOnly(false)
  }

  return (
    <div className="ann-page">
      {/* Vibrant Deep Navy Header with Colorful Gradient Accents */}
      <header className="ann-hero">
        <div className="ann-hero__orb ann-hero__orb--1" aria-hidden="true" />
        <div className="ann-hero__orb ann-hero__orb--2" aria-hidden="true" />
        <div className="ann-hero__orb ann-hero__orb--3" aria-hidden="true" />

        <div className="container ann-hero__inner">
          <div className="ann-hero__top-row">
            <a className="ann-hero__back" href="#/dashboard">
              <ChevronLeftIcon size={16} />
              <span>{t(TEXT.back)}</span>
            </a>

            <span className="ann-hero__demo-pill">{t(TEXT.demoPill)}</span>
          </div>

          <div className="ann-hero__main">
            <div className="ann-hero__copy">
              <span className="ann-hero__eyebrow">
                <MegaphoneIcon size={15} />
                <span>{t(TEXT.eyebrow)}</span>
              </span>
              <h1 className="ann-hero__title">{t(TEXT.title)}</h1>
              <p className="ann-hero__subtitle">{t(TEXT.subtitle)}</p>
            </div>

            <div className="ann-hero__status-box">
              <div className="ann-hero__unread-stat">
                <strong>{n(unreadCount)}</strong>
                <span>
                  {unreadCount > 0 ? t(TEXT.unreadLabel) : t(TEXT.allCaughtUp)}
                </span>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  className="ann-hero__mark-all"
                  onClick={handleMarkAllRead}
                >
                  <CheckCircleIcon size={16} />
                  <span>{t(TEXT.markAllRead)}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <section className="ann-content">
        <div className="container">
          {/* Demo Notice */}
          <div className="ann-demo-banner" role="note">
            <InfoIcon size={18} />
            <p>{t(TEXT.demoNotice)}</p>
          </div>

          {/* Colorful Category Filters */}
          <div className="ann-filters-bar">
            <div
              className="ann-filters"
              role="group"
              aria-label={t(TEXT.title)}
            >
              <button
                type="button"
                className={`ann-filter-btn ann-filter-btn--all ${
                  selectedCategory === 'all' ? 'ann-filter-btn--active' : ''
                }`}
                onClick={() => setSelectedCategory('all')}
                aria-pressed={selectedCategory === 'all'}
              >
                <span>{t(TEXT.all)}</span>
                <span className="ann-filter-btn__count">
                  {n(categoryCounts.all)}
                </span>
              </button>

              {ANNOUNCEMENT_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`ann-filter-btn ann-filter-btn--${cat.id} ${
                      isSelected ? 'ann-filter-btn--active' : ''
                    }`}
                    onClick={() => setSelectedCategory(cat.id)}
                    aria-pressed={isSelected}
                  >
                    <CategoryIcon category={cat.id} size={16} />
                    <span>{t(cat.label)}</span>
                    <span className="ann-filter-btn__count">
                      {n(categoryCounts[cat.id] ?? 0)}
                    </span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              className={`ann-unread-toggle ${
                unreadOnly ? 'ann-unread-toggle--active' : ''
              }`}
              onClick={() => setUnreadOnly((prev) => !prev)}
              aria-pressed={unreadOnly}
            >
              <span className="ann-unread-dot" aria-hidden="true" />
              <span>{t(TEXT.unreadOnly)}</span>
            </button>
          </div>

          {/* Results or Friendly Empty State */}
          {filtered.length > 0 ? (
            <div className="ann-sections">
              {pinnedItems.length > 0 && (
                <div className="ann-group">
                  <div className="ann-group__heading">
                    <span className="ann-group__pin-icon" aria-hidden="true">
                      <PinIcon size={15} />
                    </span>
                    <h2>{t(TEXT.pinnedHeading)}</h2>
                  </div>

                  <div className="ann-grid">
                    {pinnedItems.map((item) => (
                      <AnnouncementCard
                        key={item.id}
                        announcement={item}
                        isRead={readIds.includes(item.id)}
                        onOpen={handleOpenAnnouncement}
                      />
                    ))}
                  </div>
                </div>
              )}

              {regularItems.length > 0 && (
                <div className="ann-group">
                  <div className="ann-group__heading">
                    <h2>{t(TEXT.latestHeading)}</h2>
                  </div>

                  <div className="ann-grid">
                    {regularItems.map((item) => (
                      <AnnouncementCard
                        key={item.id}
                        announcement={item}
                        isRead={readIds.includes(item.id)}
                        onOpen={handleOpenAnnouncement}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="ann-empty" role="status">
              <div className="ann-empty__icon" aria-hidden="true">
                <MegaphoneIcon size={30} />
              </div>
              <h2>{t(TEXT.emptyTitle)}</h2>
              <p>
                {unreadOnly
                  ? t(TEXT.emptyUnreadBody)
                  : t(TEXT.emptyDefaultBody)}
              </p>
              {(selectedCategory !== 'all' || unreadOnly) && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleResetFilters}
                >
                  {t(TEXT.showAll)}
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      <AnnouncementModal
        announcement={activeAnnouncement}
        onClose={() => setActiveAnnouncement(null)}
      />
    </div>
  )
}
