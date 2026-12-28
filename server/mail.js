/*
 * The letters that this site sends. A mail service is `sendMail({ to, subject, text, html })`,
 * chosen in server/config.js. It must raise an error when the letter was not accepted.
 */

const NAME = 'MiriStudy'

const WORDS = {
  my: {
    register: ['အကောင့်ဖွင့်ဖို့ ကုဒ်', 'MiriStudy မှာ အကောင့်ဖွင့်ဖို့ ဒီကုဒ်ကို ရိုက်ထည့်ပါ။'],
    reset: ['စကားဝှက်အသစ် သတ်မှတ်ဖို့ ကုဒ်', 'စကားဝှက်အသစ် သတ်မှတ်ဖို့ ဒီကုဒ်ကို ရိုက်ထည့်ပါ။'],
    time: 'ဒီကုဒ်က ၁၀ မိနစ်အတွင်းပဲ အသုံးဝင်ပါတယ်။ ဘယ်သူ့ကိုမှ မပြောပါနဲ့။ MiriStudy ဝန်ထမ်းက ဒီကုဒ်ကို ဘယ်တော့မှ မမေးပါဘူး။',
    ignore: 'ကိုယ်တိုင် တောင်းထားတာ မဟုတ်ရင် ဒီအီးမေးလ်ကို လျစ်လျူရှုလိုက်ပါ။ ဘာမှ ပြောင်းလဲသွားမှာ မဟုတ်ပါဘူး။',
  },
  en: {
    register: ['Your sign-up code', 'Enter this code to create your MiriStudy account.'],
    reset: ['Your password code', 'Enter this code to choose a new password.'],
    time: 'The code works for 10 minutes. Don’t share it with anyone. MiriStudy staff will never ask you for it.',
    ignore: 'If you didn’t ask for this, you can ignore this email. Nothing will change.',
  },
  ko: {
    register: ['회원가입 인증번호', 'MiriStudy 회원가입을 위해 아래 인증번호를 입력하세요.'],
    reset: ['비밀번호 재설정 인증번호', '새 비밀번호를 설정하려면 아래 인증번호를 입력하세요.'],
    time: '인증번호는 10분 동안만 쓸 수 있습니다. 다른 사람에게 알려 주지 마세요. MiriStudy 직원은 인증번호를 묻지 않습니다.',
    ignore: '직접 요청하지 않았다면 이 메일을 무시하세요. 아무것도 바뀌지 않습니다.',
  },
}

/** The letter with a code. It holds no name or other text that a visitor typed, so nobody can send their own words with it. */
export function codeLetter({ kind, code, lang }) {
  const { [kind]: [title, lead], time, ignore } = WORDS[lang]
  return {
    // The code is in the subject too, so it can be read from the notification.
    subject: `${code} - ${NAME} ${title}`,
    text: [lead, code, time, ignore, NAME].join('\n\n'),
    html: `<!doctype html>
<html lang="${lang}"><body style="margin:0;padding:24px 12px;background:#f3f6fa;font-family:'Noto Sans Myanmar','Myanmar Text',Pyidaungsu,Arial,sans-serif;color:#12284a">
<div style="max-width:480px;margin:0 auto;padding:28px 24px;background:#ffffff;border:1px solid #d9e0ea;border-radius:16px;font-size:16px;line-height:1.8">
<p style="margin:0 0 16px;font-size:18px;font-weight:bold">${NAME}</p>
<p style="margin:0 0 16px">${lead}</p>
<p style="margin:0 0 16px;padding:16px;background:#fff6e0;border-radius:12px;font-size:32px;font-weight:bold;letter-spacing:6px;text-align:center">${code}</p>
<p style="margin:0 0 12px;font-size:14px;color:#4a5b73">${time}</p>
<p style="margin:0;font-size:14px;color:#4a5b73">${ignore}</p>
</div></body></html>`,
  }
}

/** For a developer's computer: the letter is printed where the API runs, and nothing is sent. */
export async function printLetter({ to, subject, text }) {
  console.log(`\n--- Mail to ${to} (not sent)\n${subject}\n\n${text}\n---\n`)
}
