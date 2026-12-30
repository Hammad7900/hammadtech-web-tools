// Shared typo scoring. Keep exact names and aliases ahead of approximate suggestions.
const htSearch = (() => {
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
  const core = (s) =>
    clean(s)
      .split(' ')
      .filter(
        (w) =>
          ![
            'i',
            'want',
            'to',
            'please',
            'my',
            'a',
            'an',
            'the',
            'with',
            'can',
            'how',
            'do',
            'you',
          ].includes(w),
      )
  function distance(a, b) {
    if (a === b) return 0
    if (a.length > 36 || Math.abs(a.length - b.length) > 3) return 99
    let last,
      prev = Array.from({ length: b.length + 1 }, (_, i) => i)
    for (let i = 1; i <= a.length; i++) {
      const row = [i]
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(row[j - 1] + 1, prev[j] + 1, prev[j - 1] + (a[i - 1] !== b[j - 1]))
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
          row[j] = Math.min(row[j], last[j - 2] + 1)
      }
      last = prev
      prev = row
    }
    return prev[b.length]
  }
  function closest(rows, query) {
    const words = core(query).slice(0, 7)
    if (!words.length) return []
    return rows
      .map((r) => {
        const title = clean(r.name).split(' ')
        const terms = [...new Set([...title, ...core(r.key || '')])].filter(Boolean)
        let score = 0,
          bits = []
        for (const w of words) {
          if (w.length > 36) continue
          let best = 0,
            word = ''
          for (const t of terms) {
            const diff =
              t === w ? 0 : t.startsWith(w) && w.length > 2 ? 0.5 : w.length < 3 ? 99 : distance(w, t)
            if (diff > Math.min(3, Math.ceil(w.length / 3))) continue
            const value = (1 - diff / Math.max(t.length, w.length)) * (title.includes(t) ? 1.3 : 1)
            if (value > best) {
              best = value
              word = t
            }
          }
          score += best
          if (word) bits.push(word)
        }
        return { r, score: score / words.length, bits }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
  }
  return { closest, clean }
})()

const tools=['Image resizer','Image background remover','Word counter','PDF viewer','JSON formatter','Image compressor'].map(name=>({name}))
const input=document.querySelector('input')
input.oninput=()=>{
 const matches=htSearch.closest(tools,input.value).filter(x=>x.score>0)
 document.querySelector('output').textContent=matches.map(x=>x.r.name).join(' · ')||'No match'
}
input.oninput()
