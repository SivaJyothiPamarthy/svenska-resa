import { useEffect, useMemo, useState } from 'react'
import { clearTrackerState, loadTrackerState, saveTrackerState } from './storage'

const DAYS_SE = ['Sön', 'Mån', 'Tis', 'Ons', 'Tor', 'Fre', 'Lör']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec']
const START_DATE = '2026-03-05'
const MONTHLY_WORD_GOAL = 84

const TASKS = [
  { id: 'article', emoji: '📖', label: 'Read 1 article', sublabel: '8sidor.se', points: 2 },
  { id: 'listen', emoji: '🎧', label: 'Listen while cooking', sublabel: 'Klartext / SFIpodd', points: 2 },
  { id: 'words', emoji: '✍️', label: '3 new words', sublabel: 'Write in a sentence', points: 1 },
  { id: 'speak', emoji: '🗣️', label: 'Say summary out loud', sublabel: 'What was the article about?', points: 1 }
]

const LINKS = [
  { label: '8 Sidor', url: 'https://8sidor.se', emoji: '📰' },
  { label: 'Klartext', url: 'https://sverigesradio.se/klartext', emoji: '📻' },
  { label: 'SFIpodd', url: 'https://sfipodd.se', emoji: '🎙️' },
  { label: 'LEXIN', url: 'https://lexin.nada.kth.se', emoji: '📖' },
  { label: 'Läsa C', url: 'https://lasabcd.se/lasa-c/', emoji: '📚' },
  { label: 'Digitala spåret', url: 'https://digitalasparet.se', emoji: '💻' },
  { label: 'SVT Lätt', url: 'https://www.svtplay.se/nyheter-pa-latt-svenska', emoji: '📺' },
  { label: 'Asinger', url: 'https://www.asinger.net/testc.html', emoji: '✏️' }
]

const MOTIVATIONS = [
  'Du är 11 svar från att klara provet! 💪',
  '3 ord om dagen = 84 ord på en månad!',
  'Varje dag räknas. Du gör bra ifrån dig!',
  'Läsa + Höra = det är allt du behöver fixa!',
  '5 minuter idag > 0 minuter idag',
  'Du klarade Tala och Skriva. Du KAN svenska!',
  'En artikel om dagen. Det räcker. 🍀',
  'Dina barn ser att du kämpar. Det är viktigt.',
  'Ge inte upp. Du är så nära!',
  'Consistency beats perfection. Alltid.',
  'Dag 1 börjar idag. 5 mars 2026. 💛',
  'Du misslyckades inte. Du lärde dig hur provet fungerar.',
  'Halvvägs redan — Skriva ✅ Tala ✅'
]

function getDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function formatDateLabel(dateKey) {
  const date = new Date(`${dateKey}T12:00:00`)
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`
}

function getDaysSinceStart() {
  return Math.max(0, Math.floor((new Date() - new Date(START_DATE)) / (1000 * 60 * 60 * 24))) + 1
}

function createExportBlob(state) {
  const payload = {
    exportedAt: new Date().toISOString(),
    ...state
  }
  return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
}

export default function App() {
  const initialDate = getDateKey(new Date())
  const [data, setData] = useState({})
  const [words, setWords] = useState({})
  const [notes, setNotes] = useState({})
  const [selectedDate, setSelectedDate] = useState(initialDate)
  const [newWord, setNewWord] = useState('')
  const [newMeaning, setNewMeaning] = useState('')
  const [newSentence, setNewSentence] = useState('')
  const [saveStatus, setSaveStatus] = useState('')
  const [activeTab, setActiveTab] = useState('today')
  const [loaded, setLoaded] = useState(false)
  const [installEvent, setInstallEvent] = useState(null)

  useEffect(() => {
    const saved = loadTrackerState()
    setData(saved.data)
    setWords(saved.words)
    setNotes(saved.notes)
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      saveTrackerState({ data, words, notes })
      setSaveStatus('✅ Sparat!')
      const timeout = setTimeout(() => setSaveStatus(''), 1800)
      return () => clearTimeout(timeout)
    } catch {
      setSaveStatus('⚠️ Kunde inte spara')
      const timeout = setTimeout(() => setSaveStatus(''), 2800)
      return () => clearTimeout(timeout)
    }
  }, [data, words, notes, loaded])

  useEffect(() => {
    const handler = (event) => {
      event.preventDefault()
      setInstallEvent(event)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const daysSinceStart = getDaysSinceStart()
  const motivation = MOTIVATIONS[daysSinceStart % MOTIVATIONS.length]
  const todayKey = getDateKey(new Date())
  const isToday = selectedDate === todayKey
  const todayData = data[selectedDate] || {}
  const selectedWords = words[selectedDate] || []
  const selectedNote = notes[selectedDate] || ''
  const maxPoints = TASKS.reduce((sum, item) => sum + item.points, 0)
  const selectedPoints = TASKS.reduce((sum, item) => sum + (todayData[item.id] ? item.points : 0), 0)
  const totalWords = Object.values(words).reduce((sum, item) => sum + item.length, 0)

  const streak = useMemo(() => {
    let count = 0
    const date = new Date()
    while (true) {
      const key = getDateKey(date)
      const dayData = data[key]
      const dayWords = words[key] || []
      if ((dayData && Object.values(dayData).some(Boolean)) || dayWords.length > 0) {
        count += 1
        date.setDate(date.getDate() - 1)
      } else {
        break
      }
    }
    return count
  }, [data, words])

  const totalStudyDays = useMemo(() => {
    const allKeys = new Set([...Object.keys(data), ...Object.keys(words)])
    return [...allKeys].filter((key) => {
      const dayData = data[key] || {}
      const dayWords = words[key] || []
      return Object.values(dayData).some(Boolean) || dayWords.length > 0
    }).length
  }, [data, words])

  const calendarDays = useMemo(() => {
    const all = []
    const startDate = new Date(START_DATE)
    const today = new Date()
    const calStart = new Date(Math.max(startDate.getTime(), today.getTime() - 20 * 24 * 60 * 60 * 1000))
    for (let day = new Date(calStart); day <= today; day.setDate(day.getDate() + 1)) {
      all.push(new Date(day))
    }
    return all
  }, [])

  function toggleTask(taskId) {
    setData((prev) => ({
      ...prev,
      [selectedDate]: {
        ...(prev[selectedDate] || {}),
        [taskId]: !(prev[selectedDate] || {})[taskId]
      }
    }))
  }

  function addWord() {
    if (!newWord.trim()) return
    const nextWord = {
      word: newWord.trim(),
      meaning: newMeaning.trim(),
      sentence: newSentence.trim()
    }
    setWords((prev) => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), nextWord]
    }))
    setNewWord('')
    setNewMeaning('')
    setNewSentence('')
  }

  function removeWord(dateKey, index) {
    setWords((prev) => ({
      ...prev,
      [dateKey]: (prev[dateKey] || []).filter((_, itemIndex) => itemIndex !== index)
    }))
  }

  function updateNote(value) {
    setNotes((prev) => ({ ...prev, [selectedDate]: value }))
  }

  async function installApp() {
    if (!installEvent) return
    await installEvent.prompt()
    await installEvent.userChoice
    setInstallEvent(null)
  }

  function exportData() {
    const blob = createExportBlob({ data, words, notes })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `svenska-resa-backup-${todayKey}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  function importData(event) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'))
        setData(parsed.data || {})
        setWords(parsed.words || {})
        setNotes(parsed.notes || {})
        setSaveStatus('✅ Backup importerad!')
        setTimeout(() => setSaveStatus(''), 2500)
      } catch {
        setSaveStatus('⚠️ Ogiltig backupfil')
        setTimeout(() => setSaveStatus(''), 2500)
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  function resetAll() {
    if (!window.confirm('Vill du verkligen radera all data? Detta kan inte ångras.')) return
    setData({})
    setWords({})
    setNotes({})
    clearTrackerState()
  }

  if (!loaded) {
    return <div className="screen-loader">Laddar...</div>
  }

  return (
    <div className="app-shell">
      <div className="gradient-orb orb-one" />
      <div className="gradient-orb orb-two" />

      <header className="header-card">
        <div className="eyebrow">SFI • Mobile tracker</div>
        <h1>Min Svenska Resa</h1>
        <p className="motivation">{motivation}</p>
        <p className="meta-line">
          Startdatum: 5 mars 2026 — Dag {daysSinceStart} av din resa
          {saveStatus ? <span className="save-status">{saveStatus}</span> : null}
        </p>
        {installEvent ? (
          <button className="install-btn" onClick={installApp}>Installera app på mobilen</button>
        ) : null}
      </header>

      <section className="stats-grid">
        {[
          { label: 'Streak', value: `${streak} 🔥`, accent: 'orange' },
          { label: 'Dag', value: `#${daysSinceStart}`, accent: 'gold' },
          { label: 'Ord', value: totalWords, accent: 'green' },
          { label: 'Studiedagar', value: totalStudyDays, accent: 'blue' }
        ].map((item) => (
          <div className="stat-card" key={item.label}>
            <div className={`stat-value ${item.accent}`}>{item.value}</div>
            <div className="stat-label">{item.label}</div>
          </div>
        ))}
      </section>

      <section className="calendar-strip">
        {calendarDays.map((date) => {
          const key = getDateKey(date)
          const dayData = data[key] || {}
          const wordCount = (words[key] || []).length
          const completedTasks = TASKS.filter((task) => dayData[task.id]).length
          const isSelected = selectedDate === key
          const dayIsToday = key === todayKey
          return (
            <button
              type="button"
              key={key}
              className={`calendar-day ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedDate(key)}
            >
              <span className="day-name">{DAYS_SE[date.getDay()]}</span>
              <span className={`day-number ${dayIsToday ? 'today' : ''}`}>{date.getDate()}</span>
              <span className="day-dots">
                <span className={`dot ${completedTasks === 4 ? 'complete' : completedTasks > 0 ? 'partial' : ''}`} />
                <span className={`mini-word-count ${wordCount > 0 ? 'has-words' : ''}`}>{wordCount}</span>
              </span>
            </button>
          )
        })}
      </section>

      <nav className="tabs-row">
        {[
          { id: 'today', label: 'Idag' },
          { id: 'words', label: 'Ordlista' },
          { id: 'links', label: 'Länkar' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'today' ? (
        <main className="content-stack">
          <section className="panel">
            <div className="panel-row split-row">
              <span className="muted">{isToday ? 'Dagens framsteg' : `Framsteg för ${formatDateLabel(selectedDate)}`}</span>
              <span className="highlight">{selectedPoints}/{maxPoints} poäng</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${(selectedPoints / maxPoints) * 100}%` }} />
            </div>
            {selectedPoints === maxPoints ? <p className="success-text">✨ Alla uppgifter klara! Bra jobbat!</p> : null}
          </section>

          <section className="task-list">
            {TASKS.map((task) => {
              const done = Boolean(todayData[task.id])
              return (
                <button type="button" key={task.id} className={`task-card ${done ? 'done' : ''}`} onClick={() => toggleTask(task.id)}>
                  <span className="checkmark">{done ? '✓' : ''}</span>
                  <span className="task-emoji">{task.emoji}</span>
                  <span className="task-copy">
                    <span className="task-title">{task.label}</span>
                    <span className="task-subtitle">{task.sublabel}</span>
                  </span>
                  <span className="task-points">+{task.points}p</span>
                </button>
              )
            })}
          </section>

          <section className="panel">
            <div className="panel-title">Dagens ord</div>
            <div className="word-counter">{selectedWords.length} ord sparade för {formatDateLabel(selectedDate)}</div>
            <div className="word-list">
              {selectedWords.map((item, index) => (
                <div className="word-item" key={`${item.word}-${index}`}>
                  <div>
                    <div className="word-main">{item.word}</div>
                    {item.meaning ? <div className="word-sub">— {item.meaning}</div> : null}
                    {item.sentence ? <div className="word-sentence">“{item.sentence}”</div> : null}
                  </div>
                  <button type="button" className="icon-btn" onClick={() => removeWord(selectedDate, index)}>✕</button>
                </div>
              ))}
            </div>

            <div className="form-grid">
              <input value={newWord} onChange={(e) => setNewWord(e.target.value)} placeholder="Nytt ord (t.ex. ansökan)" />
              <input value={newMeaning} onChange={(e) => setNewMeaning(e.target.value)} placeholder="Betydelse" />
              <textarea value={newSentence} onChange={(e) => setNewSentence(e.target.value)} placeholder="Skriv en mening" rows="3" />
              <button type="button" className="primary-btn" onClick={addWord}>Lägg till ord</button>
            </div>
          </section>

          <section className="panel">
            <div className="panel-title">Kort anteckning för dagen</div>
            <textarea
              value={selectedNote}
              onChange={(e) => updateNote(e.target.value)}
              placeholder="Vad gick bra idag? Vad vill du repetera imorgon?"
              rows="4"
            />
          </section>

          <section className="panel goal-panel">
            <div className="panel-title blue">🎯 Mål: Klara SFI C</div>
            <div className="goal-grid">
              <div><span>Läsa</span><span className="warn">fick 19 — behöver 6 till</span></div>
              <div><span>Höra</span><span className="warn">fick 9 — behöver 5 till</span></div>
              <div><span>Skriva</span><span className="ok">✅ Godkänd</span></div>
              <div><span>Tala</span><span className="ok">✅ Godkänd</span></div>
            </div>
            <div className="goal-banner">11 rätta svar till = Godkänd! Du kan!</div>
          </section>
        </main>
      ) : null}

      {activeTab === 'words' ? (
        <main className="content-stack">
          <section className="panel center-panel">
            <div className="big-number">{totalWords}</div>
            <div className="muted uppercase">Totalt inlärda ord</div>
            <div className="success-text">
              {totalWords >= MONTHLY_WORD_GOAL
                ? '🎉 Du har nått 84-ordsmålet!'
                : `${MONTHLY_WORD_GOAL - totalWords} ord kvar till månadsmålet (${MONTHLY_WORD_GOAL})`}
            </div>
            <div className="progress-track top-gap">
              <div className="progress-fill mixed" style={{ width: `${Math.min((totalWords / MONTHLY_WORD_GOAL) * 100, 100)}%` }} />
            </div>
          </section>

          {Object.entries(words)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([dateKey, dayWords]) => {
              if (!dayWords?.length) return null
              return (
                <section className="panel" key={dateKey}>
                  <div className="muted uppercase">{formatDateLabel(dateKey)}</div>
                  {dayWords.map((item, index) => (
                    <div className="word-item compact" key={`${dateKey}-${item.word}-${index}`}>
                      <div>
                        <div className="word-main">{item.word}</div>
                        {item.meaning ? <div className="word-sub">— {item.meaning}</div> : null}
                        {item.sentence ? <div className="word-sentence">“{item.sentence}”</div> : null}
                      </div>
                    </div>
                  ))}
                </section>
              )
            })}
        </main>
      ) : null}

      {activeTab === 'links' ? (
        <main className="content-stack">
          <section className="panel">
            <p className="muted">Klicka för att öppna. Börja alltid med 8 Sidor.</p>
            <div className="link-list">
              {LINKS.map((link) => (
                <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className="resource-link">
                  <span>{link.emoji}</span>
                  <span>{link.label}</span>
                  <span className="arrow">→</span>
                </a>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-title">Backup</div>
            <div className="backup-actions">
              <button type="button" className="primary-btn" onClick={exportData}>Exportera data</button>
              <label className="secondary-btn">
                Importera backup
                <input type="file" accept="application/json" onChange={importData} hidden />
              </label>
            </div>
          </section>

          <section className="panel">
            <div className="panel-title">YouTube</div>
            <p className="muted line-height">
              Sök på YouTube:<br />
              • Mikael Petersson SFI — nyheter på langsamsvenska<br />
              • Peter SFI — grammatik<br />
              • Svenska med Anastasia — teman<br />
              • Learn Easy Swedish — dubbla undertexter
            </p>
          </section>

          <button type="button" className="danger-btn" onClick={resetAll}>Radera all data</button>
        </main>
      ) : null}
    </div>
  )
}
