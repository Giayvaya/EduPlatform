import { L, useLang } from '../lib/lang'
import VideoPlayer from './VideoPlayer'

const TEXT = {
  watch: L('သင်ခန်းစာ ဗီဒီယို', 'Lesson video', '강의 영상'),
  soon: L('ဗီဒီယို ပြင်ဆင်နေပါတယ်။', 'The video is being prepared.', '영상을 준비하고 있습니다.'),
}

/** The recording of one lesson, wherever it is kept. The other properties go to the site's own player. */
export default function LessonPlayer({ lesson, ...rest }) {
  const { t } = useLang()
  if (lesson.video_embed) {
    return <iframe className="player" src={lesson.video_embed} title={t(TEXT.watch)} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
  }
  const src = lesson.has_file ? `/api/lessons/${lesson.id}/video` : lesson.sample_video
  if (!src) return <p className="player player--empty">{t(TEXT.soon)}</p>
  return <VideoPlayer src={src} poster={lesson.sample_video?.replace('.mp4', '.jpg')} preload={lesson.sample_video ? 'none' : 'metadata'} {...rest} />
}
