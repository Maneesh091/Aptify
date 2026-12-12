import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext.jsx';

// Smoothly scrolls to the top of the current page.
export function scrollToPageTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Removes trailing difficulty tags such as "(medium)" from displayed test titles.
export function cleanTestTitle(title = '') {
  return String(title)
    .replace(/\s*\((?:easy|medium|hard)\)\s*$/i, '')
    .trim();
}

const DIFFICULTY_STYLES = {
  easy: { label: 'Easy', color: 'var(--success)', soft: 'var(--success-soft)' },
  medium: { label: 'Medium', color: 'var(--warning)', soft: 'var(--warning-soft)' },
  hard: { label: 'Hard', color: 'var(--danger)', soft: 'var(--danger-soft)' },
};

// Color-coded difficulty pill: Easy (green), Medium (yellow), Hard (red).
export function DifficultyBadge({ difficulty = 'medium' }) {
  const tone = DIFFICULTY_STYLES[String(difficulty).toLowerCase()] || DIFFICULTY_STYLES.medium;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
      style={{ backgroundColor: tone.soft, color: tone.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tone.color }} />
      {tone.label}
    </span>
  );
}

// Animated three-line hamburger button that smoothly morphs into a close cross.
export function HamburgerButton({ open, onClick, label = 'Toggle navigation', className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-label={label}
      className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] transition hover:border-[var(--border-strong)] active:scale-95 ${className}`}
    >
      <span className="relative h-4 w-[18px]" aria-hidden="true">
        <span
          className={`absolute left-0 h-[1.75px] w-full rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'top-[7px] rotate-45' : 'top-[2px]'
          }`}
        />
        <span
          className={`absolute top-[7px] left-0 h-[1.75px] w-full origin-center rounded-full bg-current transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
          }`}
        />
        <span
          className={`absolute left-0 h-[1.75px] w-full rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'top-[7px] -rotate-45' : 'top-[12px]'
          }`}
        />
      </span>
    </button>
  );
}

// Compact theme toggle button with rotating celestial icon and radial transition trigger.
export function ThemeToggle({ compact = false }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme(e)}
      title={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
      aria-label={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
      className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] active:scale-95"
    >
      <span className="relative flex h-4 w-4 items-center justify-center" aria-hidden="true">
        <svg
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.8}
          stroke="currentColor"
          className={`absolute h-4 w-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-90 opacity-0'
          }`}
          style={{ color: 'var(--warning)' }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
        </svg>
        <svg
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.8}
          stroke="currentColor"
          className={`absolute h-4 w-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark ? 'scale-0 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'
          }`}
          style={{ color: 'var(--accent)' }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
        </svg>
      </span>
      {!compact && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}

// Shared outside-tap, page-scroll, and Escape-key dismissal for floating popovers and select menus.
function useDismissibleLayer(open, onClose, ref) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) closeRef.current();
    };
    const onScroll = (e) => {
      if (ref.current && e.target instanceof Node && ref.current.contains(e.target)) return;
      closeRef.current();
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') closeRef.current();
    };
    document.addEventListener('pointerdown', onOutside);
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('keydown', onEsc);
    };
  }, [open, ref]);
}

// Smooth theme-matched custom select menu (replaces browser-native OS blue select dropdowns).
export function SelectField({ value, onChange, options = [], disabled = false, className = '' }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useDismissibleLayer(open, () => setOpen(false), wrapRef);

  const activeOption = options.find((opt) => String(opt.value) === String(value)) || options[0];

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        onClick={() => !disabled && setOpen((o) => !o)}
        className="input-classic flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-55"
        style={
          open
            ? { borderColor: 'var(--accent)', boxShadow: '0 0 0 3px var(--accent-soft)' }
            : undefined
        }
      >
        <span className="truncate text-sm text-[var(--text-primary)]">{activeOption?.label ?? value}</span>
        <svg
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className={`h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open && (
        <div
          className="surface-card animate-modal absolute right-0 left-0 z-40 mt-1.5 max-h-60 overflow-y-auto rounded-2xl p-1.5"
          style={{ boxShadow: 'var(--shadow-float)' }}
        >
          {options.map((opt) => {
            const selected = String(opt.value) === String(value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange?.(opt.value);
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition"
                style={
                  selected
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                        fontWeight: 600,
                      }
                    : { color: 'var(--text-primary)' }
                }
                onMouseEnter={(e) => {
                  if (!selected) e.currentTarget.style.backgroundColor = 'var(--bg-subtle)';
                }}
                onMouseLeave={(e) => {
                  if (!selected) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span className="truncate">{opt.label}</span>
                {selected && (
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 shrink-0">
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatCompressedSnippet(raw = '') {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('\n')) return trimmed;

  // Expand single-line Python/C-style/SQL snippets cleanly when cached inline.
  return trimmed
    .replace(/\s+(?=(?:class|def)\s+[A-Za-z_])/g, '\n')
    .replace(/:\s+(?=(?:def\s+|return\b|pass\b|if\s+|elif\s+|else:|for\s+|while\s+|print\b|self\.))/g, ':\n  ')
    .replace(/\s+(?=(?:FROM|WHERE|GROUP BY|HAVING|ORDER BY|INNER JOIN|LEFT JOIN|RIGHT JOIN|VALUES)\b)/g, '\n')
    .replace(/;\s*(?=\S)/g, ';\n')
    .replace(/\{\s*(?=\S)/g, '{\n  ')
    .replace(/\s*\}\s*(?=\S)/g, '\n}\n')
    .trim();
}

function parseQuestionParts(rawText = '') {
  const text = String(rawText || '').trim();
  if (!text) return [];

  // 1. Handle markdown fenced code blocks first.
  const fenceRegex = /```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g;
  if (fenceRegex.test(text)) {
    fenceRegex.lastIndex = 0;
    const parts = [];
    let lastIndex = 0;
    let match;
    while ((match = fenceRegex.exec(text)) !== null) {
      const before = text.slice(lastIndex, match.index).trim();
      if (before) parts.push({ type: 'text', content: before });
      const code = match[2].trim();
      if (code) parts.push({ type: 'code', lang: match[1].trim() || 'Code', content: code });
      lastIndex = fenceRegex.lastIndex;
    }
    const after = text.slice(lastIndex).trim();
    if (after) parts.push({ type: 'text', content: after });
    if (parts.length) return parts;
  }

  // 2. Detect compressed inline code snippets embedded in single-paragraph prompts.
  const codeStartMatch = text.match(
    /(?:^|:\s+|\n)\s*(?=(?:class\s+[A-Za-z_]\w*(?:\([^)]*\))?:|def\s+[A-Za-z_]\w*\s*\(|#include\s*<|import\s+[A-Za-z_]|function\s+[A-Za-z_]\w*\s*\(|(?:SELECT|CREATE\s+TABLE|INSERT\s+INTO|WITH)\s+[A-Za-z_*`]))/
  );
  if (codeStartMatch && codeStartMatch.index !== undefined) {
    const colonIdx = codeStartMatch[0].indexOf(':');
    const codeStart =
      colonIdx >= 0 ? codeStartMatch.index + colonIdx + 1 : codeStartMatch.index;
    const prefix = text.slice(0, codeStart).trim();
    const rest = text.slice(codeStart).trim();

    const tailMatch = rest.match(
      /\s+(?=(?:What\s+(?:is|will|does|are|value|output)|Which\s+of|How\s+many|Find\s+the|Determine\s+the|Identify\s+the|Evaluate\s+the|Predict\s+the|Calculate\s+the|If\s+this|Given\s+the\s+above)\b[\s\S]*[?.]$)/
    );
    const codeRaw = tailMatch ? rest.slice(0, tailMatch.index).trim() : rest;
    const suffix = tailMatch ? rest.slice(tailMatch.index).trim() : '';

    if (codeRaw.length >= 12) {
      const out = [];
      if (prefix) out.push({ type: 'text', content: prefix });
      out.push({ type: 'code', lang: 'Code / Reference', content: formatCompressedSnippet(codeRaw) });
      if (suffix) out.push({ type: 'text', content: suffix });
      return out;
    }
  }

  // 3. Split standalone multi-line reference/table blocks separated by blank lines.
  const paragraphs = text.split(/\n{2,}/);
  if (paragraphs.length > 1) {
    const out = paragraphs
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block) => {
        const looksNonProse =
          /(^|\n)\s{2,}\S/.test(block) ||
          /(^|\n)\|.+\|/.test(block) ||
          /^(Input|Output|Table|Schema|Example|Given):/i.test(block) ||
          /[{};=<>]{2,}|=>/.test(block);
        return looksNonProse ? { type: 'code', lang: 'Reference', content: block } : { type: 'text', content: block };
      });
    if (out.some((p) => p.type === 'code')) return out;
  }

  return [{ type: 'text', content: text }];
}

// Displays a question cleanly, separating code snippets and reference material into distinct boxes.
export function QuestionStem({ text = '', textClassName = '', compact = false }) {
  const parts = parseQuestionParts(text);
  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      {parts.map((part, idx) =>
        part.type === 'code' ? (
          <div
            key={idx}
            className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-left"
          >
            <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/75 px-3.5 py-1.5">
              <span className="font-mono-timer text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {part.lang}
              </span>
            </div>
            <pre
              className={`font-mono-timer overflow-x-auto whitespace-pre-wrap text-[var(--text-primary)] ${
                compact ? 'p-3 text-xs leading-relaxed' : 'p-3.5 text-xs leading-relaxed sm:text-[13px]'
              }`}
            >
              <code>{part.content}</code>
            </pre>
          </div>
        ) : (
          <p key={idx} className={textClassName}>
            {part.content}
          </p>
        )
      )}
    </div>
  );
}

// Shared mobile sticky scroll-fade card deck: incoming cards glide over previous cards smoothly.
export function MobileFadeStack({ items = [], keyExtractor, renderItem, topOffset = '4.75rem' }) {
  const slotRefs = useRef([]);
  const cardRefs = useRef([]);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || items.length <= 1) return;

    let rafId = 0;

    const updateStack = () => {
      rafId = 0;
      const lastIndex = items.length - 1;
      for (let i = 0; i < items.length; i += 1) {
        const cardEl = cardRefs.current[i];
        const slotEl = slotRefs.current[i];
        if (!cardEl || !slotEl) continue;

        if (i === lastIndex) {
          cardEl.style.opacity = '1';
          cardEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
          cardEl.style.pointerEvents = 'auto';
          continue;
        }

        const nextSlot = slotRefs.current[i + 1];
        if (!nextSlot) continue;

        const slotRect = slotEl.getBoundingClientRect();
        const nextRect = nextSlot.getBoundingClientRect();
        const overlap = slotRect.bottom - nextRect.top;

        if (overlap <= 0) {
          cardEl.style.opacity = '1';
          cardEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
          cardEl.style.pointerEvents = 'auto';
        } else {
          const span = Math.max(slotRect.height * 0.85, 1);
          const progress = Math.min(Math.max(overlap / span, 0), 1);
          const scale = (1 - progress * 0.065).toFixed(4);
          const shiftY = (-(progress * 10)).toFixed(1);
          const opacity = Math.max(0, 1 - progress * 1.1).toFixed(3);

          cardEl.style.opacity = opacity;
          cardEl.style.transform = `translate3d(0, ${shiftY}px, 0) scale(${scale})`;
          cardEl.style.pointerEvents = progress > 0.6 ? 'none' : 'auto';
        }
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateStack);
    };

    updateStack();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [items]);

  return (
    <div className="space-y-6 pb-4 md:hidden">
      {items.map((item, idx) => (
        <div
          key={keyExtractor ? keyExtractor(item, idx) : idx}
          ref={(el) => {
            slotRefs.current[idx] = el;
          }}
          style={{ top: topOffset, zIndex: idx + 1 }}
          className="sticky"
        >
          <div
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="stack-deck-card"
          >
            {renderItem(item, idx)}
          </div>
        </div>
      ))}
    </div>
  );
}

// Styled collapsible panel with Warm Light / Warm Dark editorial styling.
export function Expander({ title, subtitle = '', defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className="surface-card overflow-hidden rounded-2xl transition-colors duration-200"
      style={open ? { borderColor: 'var(--border-strong)' } : undefined}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors ${
          open ? 'bg-[var(--bg-subtle)]/70' : 'hover:bg-[var(--bg-subtle)]/45'
        }`}
      >
        <div className="min-w-0">
          <h3 className="font-serif-display text-base font-semibold text-[var(--text-primary)]">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{subtitle}</p>}
        </div>
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all duration-300"
          style={
            open
              ? {
                  borderColor: 'var(--accent)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }
              : {
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--text-secondary)',
                }
          }
        >
          <svg
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className={`h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? 'rotate-180' : ''
            }`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </span>
      </button>

      <div className="expander-grid" data-open={open}>
        <div className="overflow-hidden">
          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

function acronymsFor(label = '') {
  return label
    .split(/[\s&,/()-]+/)
    .filter((w) => w && !['and', 'of', 'the', 'in', 'for'].includes(w.toLowerCase()))
    .map((w) => w[0].toLowerCase())
    .join('');
}

function rankTextMatch(text = '', query = '') {
  const lower = text.toLowerCase();
  const initials = acronymsFor(text);
  if (lower === query || initials === query) return 0;
  if (lower.startsWith(query) || initials.startsWith(query)) return 1;
  if (lower.split(/[\s&,/()-]+/).some((w) => w.startsWith(query))) return 2;
  if (lower.includes(query)) return 3;
  return -1;
}

function rankTopicMatch(topic, query) {
  const direct = rankTextMatch(topic.name, query);
  if (direct >= 0) return direct;
  if ((topic.subtopics || []).some((sub) => sub.toLowerCase().includes(query))) return 4;
  return -1;
}

// Inline Core Subject + Subtopic selector: surfaces matching suggestions cleanly as you type (no overlay dropdown).
export function SubjectSubtopicPicker({
  topics = [],
  topicLabel = '',
  subtopicLabel = '',
  onChangeTopic,
  onChangeSubtopic,
  strict = true,
  subjectSpanClass = 'sm:col-span-6',
  subtopicSpanClass = 'sm:col-span-6',
}) {
  const [topicQuery, setTopicQuery] = useState(topicLabel);
  const [subQuery, setSubQuery] = useState(subtopicLabel);
  const subInputRef = useRef(null);

  useEffect(() => {
    setTopicQuery(topicLabel);
  }, [topicLabel]);

  useEffect(() => {
    setSubQuery(subtopicLabel);
  }, [subtopicLabel]);

  const selectedTopic = topics.find((t) => t.name.toLowerCase() === topicLabel.trim().toLowerCase()) || null;
  const qTopic = topicQuery.trim().toLowerCase();

  const matchingTopics = qTopic
    ? topics
        .map((t) => ({ topic: t, rank: rankTopicMatch(t, qTopic) }))
        .filter((item) => item.rank >= 0)
        .sort((a, b) => a.rank - b.rank || a.topic.name.localeCompare(b.topic.name))
        .slice(0, 8)
        .map((item) => item.topic)
    : [];

  const qSub = subQuery.trim().toLowerCase();
  const subtopicEntries = selectedTopic
    ? (selectedTopic.subtopics || []).map((sub) => ({ subject: selectedTopic.name, subtopic: sub }))
    : topics.flatMap((t) => (t.subtopics || []).map((sub) => ({ subject: t.name, subtopic: sub })));

  const matchingSubtopics = qSub
    ? subtopicEntries
        .map((entry) => {
          const direct = rankTextMatch(entry.subtopic, qSub);
          const subjFallback = !selectedTopic && entry.subject.toLowerCase().includes(qSub) ? 4 : -1;
          const rank = direct >= 0 ? direct : subjFallback;
          return { entry, rank };
        })
        .filter((item) => item.rank >= 0)
        .sort((a, b) => a.rank - b.rank || a.entry.subtopic.localeCompare(b.entry.subtopic))
        .slice(0, 8)
        .map((item) => item.entry)
    : [];

  const isTopicSelected = Boolean(selectedTopic);
  const isSubSelected = Boolean(
    selectedTopic && (selectedTopic.subtopics || []).some((s) => s.toLowerCase() === subtopicLabel.trim().toLowerCase())
  );

  const showTopicMatches = qTopic.length > 0 && (!isTopicSelected || topicQuery.trim().toLowerCase() !== selectedTopic.name.toLowerCase());
  const showSubMatches = qSub.length > 0 && (!isSubSelected || subQuery.trim().toLowerCase() !== subtopicLabel.trim().toLowerCase());

  return (
    <div className="contents">
      <div className={subjectSpanClass}>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-medium text-[var(--text-secondary)]">Core Subject</label>
          {isTopicSelected && (
            <span className="text-[11px] font-medium" style={{ color: 'var(--success)' }}>
              Selected
            </span>
          )}
        </div>
        <div className="relative">
          <input
            type="text"
            value={topicQuery}
            onChange={(e) => {
              const val = e.target.value;
              setTopicQuery(val);
              if (!strict) {
                onChangeTopic(val);
              } else {
                const exact = topics.find((t) => t.name.toLowerCase() === val.trim().toLowerCase());
                onChangeTopic(exact ? exact.name : '');
                if (!exact && subtopicLabel) {
                  onChangeSubtopic('');
                  setSubQuery('');
                }
              }
            }}
            placeholder="Type core subject (e.g. Operating Systems, Math, Python...)"
            autoComplete="off"
            className={`input-classic ${topicQuery ? 'pr-9' : ''}`}
          />
          {topicQuery && (
            <button
              type="button"
              onClick={() => {
                setTopicQuery('');
                onChangeTopic('');
                if (strict && subtopicLabel) {
                  setSubQuery('');
                  onChangeSubtopic('');
                }
              }}
              aria-label="Clear core subject"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-xs text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              ×
            </button>
          )}
        </div>

        <div className="expander-grid" data-open={Boolean(showTopicMatches)}>
          <div className="overflow-hidden">
            <div className="pt-2">
              {matchingTopics.length === 0 ? (
                <p className="text-[11px] text-[var(--text-muted)]">No related subjects match "{topicQuery}".</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {matchingTopics.map((topic) => (
                    <button
                      key={topic._id || topic.slug || topic.name}
                      type="button"
                      onClick={() => {
                        setTopicQuery(topic.name);
                        onChangeTopic(topic.name);
                        if (!(topic.subtopics || []).some((s) => s.toLowerCase() === subtopicLabel.trim().toLowerCase())) {
                          setSubQuery('');
                          onChangeSubtopic('');
                        }
                        requestAnimationFrame(() => subInputRef.current?.focus());
                      }}
                      className="cursor-pointer rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                    >
                      {topic.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className={subtopicSpanClass}>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-xs font-medium text-[var(--text-secondary)]">Subtopic</label>
          {isSubSelected && (
            <span className="text-[11px] font-medium" style={{ color: 'var(--success)' }}>
              Selected
            </span>
          )}
        </div>
        <div className="relative">
          <input
            ref={subInputRef}
            type="text"
            value={subQuery}
            onChange={(e) => {
              const val = e.target.value;
              setSubQuery(val);
              if (!strict) {
                onChangeSubtopic(val);
              } else {
                const pool = selectedTopic ? selectedTopic.subtopics || [] : [];
                const exact = pool.find((s) => s.toLowerCase() === val.trim().toLowerCase());
                onChangeSubtopic(exact || '');
              }
            }}
            placeholder={
              selectedTopic
                ? `Type to filter ${selectedTopic.name} subtopics...`
                : 'Type a subtopic (e.g. Deadlocks, Probability, Joins...)'
            }
            autoComplete="off"
            className={`input-classic ${subQuery ? 'pr-9' : ''}`}
          />
          {subQuery && (
            <button
              type="button"
              onClick={() => {
                setSubQuery('');
                onChangeSubtopic('');
              }}
              aria-label="Clear subtopic"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-xs text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              ×
            </button>
          )}
        </div>

        <div className="expander-grid" data-open={Boolean(showSubMatches)}>
          <div className="overflow-hidden">
            <div className="pt-2">
              {matchingSubtopics.length === 0 ? (
                <p className="text-[11px] text-[var(--text-muted)]">No related subtopics match "{subQuery}".</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {matchingSubtopics.map((entry) => (
                    <button
                      key={`${entry.subject}::${entry.subtopic}`}
                      type="button"
                      onClick={() => {
                        setTopicQuery(entry.subject);
                        setSubQuery(entry.subtopic);
                        onChangeTopic(entry.subject);
                        onChangeSubtopic(entry.subtopic);
                      }}
                      className="cursor-pointer rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-1 text-left text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
                    >
                      <span>{entry.subtopic}</span>
                      {!selectedTopic && (
                        <span className="ml-1.5 text-[10px] text-[var(--text-muted)]">· {entry.subject}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Clear warning modal before crucial actions (starting/submitting tests, deleting items, signing out).
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'warning',
  busy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onEsc = (e) => {
      if (e.key === 'Escape' && !busy) onCancel?.();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, busy, onCancel]);

  if (!open) return null;

  const isDanger = tone === 'danger';

  const toneColor = isDanger ? 'var(--danger)' : 'var(--warning)';
  const toneSoft = isDanger ? 'var(--danger-soft)' : 'var(--warning-soft)';

  return (
    <div
      onClick={() => !busy && onCancel?.()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="surface-card animate-modal w-full max-w-md overflow-hidden rounded-2xl"
        style={{ boxShadow: 'var(--shadow-float)' }}
      >
        <div className="h-1 w-full" style={{ backgroundColor: toneColor }} />

        <div className="p-6">
          <div
            className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold"
            style={{ backgroundColor: toneSoft, color: toneColor }}
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                style={{ backgroundColor: toneColor }}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: toneColor }} />
            </span>
            <span>{isDanger ? 'Permanent Action' : 'Heads up'}</span>
          </div>

          <h3 className="mt-3.5 font-serif-display text-xl font-semibold text-[var(--text-primary)]">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{message}</p>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button type="button" disabled={busy} onClick={onCancel} className="btn-secondary">
              {cancelLabel}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className="btn-primary"
              style={isDanger ? { backgroundColor: 'var(--danger)', color: '#FFFFFF' } : undefined}
            >
              {busy ? 'Please wait...' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const DEFAULT_WEB_ANGLES = { yaw: Math.PI / 2, pitch: 1.02 };

// Classic editorial Thought of the Day card with a soft breeze dust-blow particle reveal.
export function ChalkThoughtBar({ thought, author }) {
  const [replayKey, setReplayKey] = useState(0);
  const trackRef = useRef(null);
  const textRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!thought) return;
    const track = trackRef.current;
    const textEl = textRef.current;
    const canvas = canvasRef.current;
    if (!track || !textEl || !canvas) return;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      textEl.style.maskImage = 'none';
      textEl.style.webkitMaskImage = 'none';
      return;
    }

    const w = track.clientWidth;
    const h = track.clientHeight;
    if (!w || !h) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Measure exact wrapped text line boxes so particles sit strictly over the text.
    const trackRect = track.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(textEl);
    const lineRects = Array.from(range.getClientRects())
      .map((r) => ({
        x: Math.max(0, r.left - trackRect.left),
        y: Math.max(0, r.top - trackRect.top),
        w: r.width,
        h: r.height,
      }))
      .filter((r) => r.w > 4 && r.h > 4);

    const boxes = lineRects.length ? lineRects : [{ x: 0, y: 4, w: w * 0.85, h: h - 8 }];
    const particles = [];
    for (const box of boxes) {
      const count = Math.min(950, Math.max(220, Math.round((box.w * box.h) / 11)));
      for (let i = 0; i < count; i += 1) {
        const isWarm = Math.random() < 0.32;
        particles.push({
          ox: box.x + Math.random() * box.w,
          oy: box.y + Math.random() * box.h,
          x: 0,
          y: 0,
          vx: 0.42 + Math.random() * 1.15,
          vy: -0.14 + (Math.random() - 0.5) * 0.42,
          r: Math.random() < 0.18 ? 1.8 + Math.random() * 1.4 : 0.65 + Math.random() * 1.0,
          phase: Math.random() * Math.PI * 2,
          freq: 0.002 + Math.random() * 0.003,
          baseAlpha: Math.random() < 0.18 ? 0.14 + Math.random() * 0.16 : 0.34 + Math.random() * 0.46,
          alpha: 0,
          decay: 0.0055 + Math.random() * 0.0055,
          isWarm,
          blown: false,
        });
      }
    }
    for (const p of particles) {
      p.x = p.ox;
      p.y = p.oy;
      p.alpha = p.baseAlpha;
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const baseRgb = isDark ? '240, 235, 224' : '92, 82, 70';
    const warmRgb = isDark ? '217, 119, 87' : '198, 97, 63';

    const setMask = (pct) => {
      const solidEnd = Math.max(-24, pct - 18);
      const fadeEnd = Math.min(124, pct + 8);
      const mask = `linear-gradient(90deg, rgba(0,0,0,1) ${solidEnd.toFixed(1)}%, rgba(0,0,0,0) ${fadeEnd.toFixed(1)}%)`;
      textEl.style.maskImage = mask;
      textEl.style.webkitMaskImage = mask;
    };

    setMask(0);

    const duration = 4800;
    const startDelay = 320;
    let startTime = null;
    let frameId;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime - startDelay;
      const rawT = elapsed < 0 ? 0 : Math.min(1, elapsed / duration);
      // Smoothstep S-curve for an unhurried, hypnotic sweep from first letter to last.
      const eased = rawT * rawT * (3 - 2 * rawT);
      const pct = eased * 116;
      const frontX = (pct / 100) * w;

      setMask(pct);
      ctx.clearRect(0, 0, w, h);

      // Subtle luminous breeze-front sheen gliding with the wave.
      if (rawT > 0 && rawT < 1) {
        const glow = ctx.createLinearGradient(frontX - 48, 0, frontX + 24, 0);
        glow.addColorStop(0, `rgba(${warmRgb}, 0)`);
        glow.addColorStop(0.65, `rgba(${warmRgb}, ${isDark ? 0.08 : 0.06})`);
        glow.addColorStop(1, `rgba(${warmRgb}, 0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(frontX - 48, 0, 72, h);
      }

      let alive = 0;
      for (const p of particles) {
        if (!p.blown && rawT > 0 && p.ox <= frontX) {
          p.blown = true;
        }
        if (p.blown) {
          p.x += p.vx;
          p.y += p.vy + Math.sin(now * p.freq + p.phase) * 0.48;
          p.vx *= 0.996;
          p.alpha -= p.decay;
        } else {
          p.x = p.ox + Math.sin(now * 0.0018 + p.phase) * 1.1;
          p.y = p.oy + Math.cos(now * 0.0022 + p.phase) * 0.85;
        }

        if (p.alpha <= 0.008) continue;
        alive += 1;
        ctx.fillStyle = `rgba(${p.isWarm ? warmRgb : baseRgb}, ${p.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (rawT < 1 || alive > 0) {
        frameId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        textEl.style.maskImage = 'none';
        textEl.style.webkitMaskImage = 'none';
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [thought, replayKey]);

  if (!thought) return null;

  return (
    <div className="surface-card animate-enter relative overflow-hidden rounded-2xl px-5 py-4">
      <div
        aria-hidden="true"
        className="absolute top-3 bottom-3 left-0 w-[3px] rounded-r-full"
        style={{ backgroundColor: 'var(--accent)' }}
      />

      <div className="mb-1 flex items-center justify-between gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-secondary)]">
          Thought of the Day
        </span>
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          title="Replay reveal"
          className="cursor-pointer rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
        >
          Replay
        </button>
      </div>

      <div ref={trackRef} className="relative overflow-hidden py-1">
        <p ref={textRef} className="font-serif-display text-base leading-snug text-[var(--text-primary)] sm:text-lg">
          “{thought}”
          {author && (
            <span className="ml-2 font-sans text-xs font-medium text-[var(--text-secondary)]">— {author}</span>
          )}
        </p>

        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}

// True 3D-projected, interactive orbitable spider-web prism chart for Topic Mastery.
export function TopicMasteryWeb({ axes = [], practicedCount = 0 }) {
  const [bloom, setBloom] = useState(0);
  const [angles, setAngles] = useState(DEFAULT_WEB_ANGLES);
  const [autoSpin, setAutoSpin] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const dragRef = useRef({ active: false, x: 0, y: 0 });

  useEffect(() => {
    setBloom(0);
    const start = performance.now();
    let frameId;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 850);
      setBloom(1 - Math.pow(1 - p, 3));
      if (p < 1) frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [axes.length, practicedCount]);

  useEffect(() => {
    if (!autoSpin || dragRef.current.active || hoveredIdx !== null) return;
    let frameId;
    let last = performance.now();
    const spin = (now) => {
      const dt = Math.min(48, now - last);
      last = now;
      setAngles((prev) => ({ ...prev, yaw: prev.yaw + dt * 0.00038 }));
      frameId = requestAnimationFrame(spin);
    };
    frameId = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(frameId);
  }, [autoSpin, hoveredIdx]);

  if (!axes.length) return null;

  const vw = 560;
  const vh = 420;
  const cx = vw / 2;
  const cy = vh / 2 + 22;
  const maxR = 205;
  const maxH = 115;
  const fov = 720;
  const camDist = 320;
  const n = axes.length;
  const levels = [0.25, 0.5, 0.75, 1];

  const { yaw, pitch } = angles;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  function project(x, y, z) {
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosP - z1 * sinP;
    const z2 = y * sinP + z1 * cosP;
    const scale = fov / (fov + camDist + z2);
    return { x: cx + x1 * scale, y: cy + y2 * scale, z: z2, scale };
  }

  function ringPoint(i, ratio, height = 0) {
    const theta = (2 * Math.PI * i) / n;
    return {
      x: Math.cos(theta) * maxR * ratio,
      y: -height,
      z: Math.sin(theta) * maxR * ratio,
    };
  }

  const scoreRatio = (pct, count) => {
    if (!count || pct <= 0) return 0.04;
    return Math.min(1, 0.16 + 0.84 * (pct / 100));
  };

  const toPts = (pts) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  // Build 3D base & elevated vertices for Average and Best polygons.
  const avgBase = axes.map((ax, i) => {
    const r = scoreRatio(ax.avgPct, ax.count) * bloom;
    const p = ringPoint(i, r, 0);
    return project(p.x, p.y, p.z);
  });

  const avgTop = axes.map((ax, i) => {
    const r = scoreRatio(ax.avgPct, ax.count) * bloom;
    const h = (ax.count > 0 ? 18 + (ax.avgPct / 100) * (maxH - 18) : 0) * bloom;
    const p = ringPoint(i, r, h);
    return project(p.x, p.y, p.z);
  });

  const bestTop = axes.map((ax, i) => {
    const r = scoreRatio(ax.bestPct, ax.count) * bloom;
    const h = (ax.count > 0 ? 22 + (ax.bestPct / 100) * (maxH + 10) : 0) * bloom;
    const p = ringPoint(i, r, h);
    return project(p.x, p.y, p.z);
  });

  const hasBestDiff = axes.some((ax) => (ax.bestPct || 0) > (ax.avgPct || 0));
  const originProj = project(0, 0, 0);
  const centerTopAvg = project(
    0,
    -(practicedCount > 0 ? (18 + (axes.reduce((s, a) => s + a.avgPct, 0) / Math.max(1, practicedCount) / 100) * 34) * bloom : 0),
    0
  );

  // Depth-sort 3D prism side walls + top triangles back-to-front (largest z drawn first).
  const faces = [];
  if (practicedCount > 0) {
    for (let i = 0; i < n; i += 1) {
      const next = (i + 1) % n;
      const sidePts = [avgBase[i], avgBase[next], avgTop[next], avgTop[i]];
      const sideZ = sidePts.reduce((s, p) => s + p.z, 0) / 4;
      const thetaMid = (2 * Math.PI * (i + 0.5)) / n + yaw;
      const shade = 0.16 + 0.22 * (0.5 + 0.5 * Math.cos(thetaMid - 0.6));
      faces.push({
        key: `side-${i}`,
        pts: sidePts,
        z: sideZ,
        fill: 'var(--accent)',
        fillOpacity: shade,
        stroke: 'var(--accent)',
        strokeOpacity: 0.55,
      });

      const roofPts = [centerTopAvg, avgTop[i], avgTop[next]];
      const roofZ = (centerTopAvg.z + avgTop[i].z + avgTop[next].z) / 3;
      faces.push({
        key: `roof-${i}`,
        pts: roofPts,
        z: roofZ - 0.5,
        fill: 'var(--accent)',
        fillOpacity: 0.28,
        stroke: 'var(--accent)',
        strokeOpacity: 0.85,
      });
    }
  }
  faces.sort((a, b) => b.z - a.z);

  // Sort outer axis labels and nodes by z for clean overlap.
  const spokeData = axes
    .map((ax, i) => {
      const outer3D = ringPoint(i, 1, 0);
      const label3D = ringPoint(i, 1.2, 8);
      const outer = project(outer3D.x, outer3D.y, outer3D.z);
      const labelPos = project(label3D.x, label3D.y, label3D.z);
      return { ax, i, outer, labelPos, topNode: avgTop[i], baseNode: avgBase[i] };
    })
    .sort((a, b) => b.outer.z - a.outer.z);

  const activeAxis = hoveredIdx !== null ? axes[hoveredIdx] : null;

  function handlePointerDown(e) {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function handlePointerMove(e) {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current.x = e.clientX;
    dragRef.current.y = e.clientY;
    setAngles((prev) => ({
      yaw: prev.yaw + dx * 0.0085,
      pitch: Math.max(0.15, Math.min(1.45, prev.pitch + dy * 0.0065)),
    }));
  }

  function handlePointerUp(e) {
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }

  return (
    <div className="grid items-center gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-4 text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
              Average (3D Volume)
            </span>
            {hasBestDiff && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: 'var(--success)' }} />
                Best Peak
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className="cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              {autoSpin ? 'Pause Spin' : 'Auto Spin'}
            </button>
            <button
              type="button"
              onClick={() => setAngles(DEFAULT_WEB_ANGLES)}
              className="cursor-pointer rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              Reset Angle
            </button>
          </div>
        </div>

        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="surface-subtle relative flex cursor-grab items-center justify-center overflow-hidden rounded-2xl p-2 active:cursor-grabbing touch-none"
        >
          <svg viewBox={`0 0 ${vw} ${vh}`} className="h-auto w-full select-none">
            {/* 3D concentric web floor rings */}
            {levels.map((lvl) => {
              const pts = axes.map((_, i) => {
                const p = ringPoint(i, lvl, 0);
                return project(p.x, p.y, p.z);
              });
              return (
                <polygon
                  key={`floor-${lvl}`}
                  points={toPts(pts)}
                  fill={lvl === 1 ? 'var(--bg-surface)' : 'none'}
                  fillOpacity={lvl === 1 ? 0.32 : 0}
                  stroke="var(--border-hairline)"
                  strokeWidth={lvl === 1 ? 1.25 : 1}
                />
              );
            })}

            {/* Upper 3D reference ceiling ring (100% height guide) */}
            <polygon
              points={toPts(
                axes.map((_, i) => {
                  const p = ringPoint(i, 1, maxH * 0.65);
                  return project(p.x, p.y, p.z);
                })
              )}
              fill="none"
              stroke="var(--border-hairline)"
              strokeOpacity="0.45"
              strokeDasharray="3 4"
            />

            {/* 3D radial floor spokes & vertical outer cage struts */}
            {spokeData.map(({ ax, i, outer }) => {
              const topCage3D = ringPoint(i, 1, maxH * 0.65);
              const topCage = project(topCage3D.x, topCage3D.y, topCage3D.z);
              const isHovered = hoveredIdx === i;
              return (
                <g key={`spoke-${ax.label}`}>
                  <line
                    x1={originProj.x}
                    y1={originProj.y}
                    x2={outer.x}
                    y2={outer.y}
                    stroke={isHovered ? 'var(--accent)' : 'var(--border-hairline)'}
                    strokeWidth={isHovered ? 1.6 : 1}
                  />
                  <line
                    x1={outer.x}
                    y1={outer.y}
                    x2={topCage.x}
                    y2={topCage.y}
                    stroke="var(--border-hairline)"
                    strokeOpacity="0.35"
                    strokeDasharray="2 3"
                  />
                </g>
              );
            })}

            {/* Center 3D axis pillar */}
            {practicedCount > 0 && (
              <line
                x1={originProj.x}
                y1={originProj.y}
                x2={centerTopAvg.x}
                y2={centerTopAvg.y}
                stroke="var(--accent)"
                strokeOpacity="0.5"
                strokeWidth="1.4"
                strokeDasharray="2 2"
              />
            )}

            {/* Depth-sorted 3D prism side walls & roof facets */}
            {faces.map((f) => (
              <polygon
                key={f.key}
                points={toPts(f.pts)}
                fill={f.fill}
                fillOpacity={f.fillOpacity}
                stroke={f.stroke}
                strokeOpacity={f.strokeOpacity}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            ))}

            {/* 3D Best Score wireframe crown */}
            {hasBestDiff && practicedCount > 0 && (
              <>
                <polygon
                  points={toPts(bestTop)}
                  fill="var(--success)"
                  fillOpacity="0.08"
                  stroke="var(--success)"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                {bestTop.map((pt, i) =>
                  axes[i].bestPct > axes[i].avgPct ? (
                    <line
                      key={`best-stem-${axes[i].label}`}
                      x1={avgTop[i].x}
                      y1={avgTop[i].y}
                      x2={pt.x}
                      y2={pt.y}
                      stroke="var(--success)"
                      strokeOpacity="0.55"
                      strokeWidth="1.2"
                    />
                  ) : null
                )}
              </>
            )}

            {/* 3D nodes & axis labels (painter-sorted back-to-front) */}
            {spokeData.map(({ ax, i, labelPos, topNode }) => {
              const isHovered = hoveredIdx === i;
              const active = ax.count > 0;
              return (
                <g
                  key={`label-${ax.label}`}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => setHoveredIdx((prev) => (prev === i ? null : i))}
                  className="cursor-pointer"
                >
                  {(active || isHovered) && (
                    <circle
                      cx={topNode.x}
                      cy={topNode.y}
                      r={(isHovered ? 5.5 : 4) * topNode.scale}
                      fill="var(--bg-surface)"
                      stroke={active ? 'var(--accent)' : 'var(--text-muted)'}
                      strokeWidth="2.2"
                    />
                  )}
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={Math.max(10, Math.min(12.5, 11.2 * labelPos.scale)).toFixed(1)}
                    fontWeight={active || isHovered ? '600' : '500'}
                    fill={
                      isHovered
                        ? 'var(--accent)'
                        : active
                        ? 'var(--text-primary)'
                        : 'var(--text-muted)'
                    }
                  >
                    {ax.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <span className="pointer-events-none absolute top-2.5 right-3 hidden text-[10px] font-medium text-[var(--text-muted)] sm:inline">
            Drag to rotate 360°
          </span>

          {activeAxis && (
            <div className="surface-card pointer-events-none absolute bottom-3 left-3 rounded-xl px-3 py-2 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">{activeAxis.label}</p>
              <p className="mt-0.5 font-mono-timer text-[11px] text-[var(--text-secondary)]">
                {activeAxis.count > 0
                  ? `Avg ${activeAxis.avgPct}% · Best ${activeAxis.bestPct}% · ${activeAxis.count} ${
                      activeAxis.count === 1 ? 'test' : 'tests'
                    }`
                  : 'Not practiced yet'}
              </p>
            </div>
          )}

          {practicedCount === 0 && (
            <div className="surface-card pointer-events-none absolute rounded-xl px-4 py-2.5 text-center text-xs text-[var(--text-secondary)]">
              Complete a practice test to shape your 3D mastery web.
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2.5 lg:col-span-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Subject Breakdown
        </p>
        {axes.map((ax, i) => (
          <div
            key={ax.label}
            onMouseEnter={() => setHoveredIdx(i)}
            onMouseLeave={() => setHoveredIdx(null)}
            onClick={() => setHoveredIdx((prev) => (prev === i ? null : i))}
            className="flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition"
            style={
              hoveredIdx === i
                ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                : { borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-canvas)' }
            }
          >
            <div className="min-w-0 pr-3">
              <p className="truncate font-medium text-[var(--text-primary)]">{ax.label}</p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {ax.count > 0 ? `${ax.count} ${ax.count === 1 ? 'test' : 'tests'} · Best ${ax.bestPct}%` : 'Not started'}
              </p>
            </div>
            <span
              className="shrink-0 font-mono-timer text-sm font-semibold"
              style={{ color: ax.count > 0 ? 'var(--accent)' : 'var(--text-muted)' }}
            >
              {ax.avgPct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Animated horizontal bar chart visualizing mastery across topics or students.
export function TopicMasteryPlot({ items = [], emptyMessage = 'Complete a test to see your progress by topic.' }) {
  if (!items.length) {
    return (
      <div className="surface-subtle rounded-xl px-4 py-8 text-center text-sm text-[var(--text-secondary)]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item, idx) => {
        const pct = Math.max(0, Math.min(100, Number(item.value) || 0));
        const fill = pct >= 75 ? 'var(--success)' : pct >= 45 ? 'var(--accent)' : 'var(--warning)';
        return (
          <div key={item.label} className="group">
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-xs">
              <span className="truncate font-semibold text-[var(--text-primary)]">{item.label}</span>
              <span className="shrink-0 font-mono-timer text-[var(--text-secondary)]">
                {item.meta ? `${item.meta} · ` : ''}
                <strong className="text-[var(--text-primary)]">{pct}%</strong>
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                style={{ width: `${pct}%`, backgroundColor: fill, '--i': idx }}
                className="bar-fill-animate h-full rounded-full transition-opacity group-hover:opacity-90"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Classic segmented control with smooth gliding indicator.
export function SlidingTabs({ tabs, value, onChange, className = '', fullWidth = false }) {
  const btnRefs = useRef([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  useLayoutEffect(() => {
    const update = () => {
      const idx = tabs.findIndex((t) => t.id === value);
      const btn = btnRefs.current[idx];
      if (!btn) return;
      setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth, ready: true });
    };

    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [tabs, value]);

  return (
    <div
      className={`surface-subtle relative inline-flex items-center rounded-xl p-1 ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      {indicator.ready && (
        <span
          aria-hidden="true"
          style={{
            width: `${indicator.width}px`,
            transform: `translate3d(${indicator.left - 4}px, 0, 0)`,
            transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), width 280ms cubic-bezier(0.22, 1, 0.36, 1)',
            backgroundColor: 'var(--bg-surface)',
            boxShadow: 'var(--shadow-card)',
          }}
          className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-lg border border-[var(--border-hairline)]"
        />
      )}

      {tabs.map((tab, idx) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative z-10 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
              fullWidth ? 'flex-1 text-center' : ''
            } ${active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

// Smooth numeric counter for dashboard totals.
export function CountUp({ value = 0, duration = 550, suffix = '' }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const startVal = display;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return (
    <span className="font-mono-timer">
      {display}
      {suffix}
    </span>
  );
}

// Calm scroll-triggered reveal wrapper for HomePage sections and cards.
export function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      data-visible={visible}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal-section ${className}`}
    >
      {children}
    </div>
  );
}

// Calm, understated loading indicator.
export function CalmLoader({ label = 'Loading...', sublabel = '' }) {
  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-strong)] border-t-[var(--accent)]" />
      <p className="mt-4 font-serif-display text-lg font-medium text-[var(--text-primary)]">{label}</p>
      {sublabel && <p className="mt-1 text-xs text-[var(--text-secondary)]">{sublabel}</p>}
    </div>
  );
}


// Theme-matched top-right Notification Bell that rings and glows when admins publish new tests.
export function NotificationBell({
  notifications = [],
  unreadCount = 0,
  onMarkRead,
  onSelectNotification,
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const hasUnread = unreadCount > 0;

  useDismissibleLayer(open, () => setOpen(false), wrapRef);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={hasUnread ? `${unreadCount} published test notifications` : 'Published test notifications'}
        title={hasUnread ? `${unreadCount} newly published test${unreadCount === 1 ? '' : 's'}` : 'Published test notifications'}
        className={`relative flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl border transition duration-200 active:scale-95 lg:px-3.5 ${
          hasUnread
            ? 'bell-glow border-[var(--accent)]/65 bg-[var(--accent-soft)] px-2.5 text-[var(--accent)]'
            : 'w-9 border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] shadow-[var(--shadow-card)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:w-auto'
        }`}
      >
        <svg
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={hasUnread ? 2 : 1.75}
          stroke="currentColor"
          className={`h-4 w-4 shrink-0 ${hasUnread && !open ? 'bell-ring' : ''}`}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"
          />
        </svg>

        {hasUnread ? (
          <>
            <span className="hidden text-xs font-semibold tracking-tight whitespace-nowrap lg:inline">
              {unreadCount === 1 ? '1 New Test' : `${unreadCount} New Tests`}
            </span>
            <span
              className="font-mono-timer flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold lg:hidden"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          </>
        ) : (
          <>
            <span className="hidden text-xs font-medium text-[var(--text-primary)] whitespace-nowrap lg:inline">
              Notifications
            </span>
            {notifications.length > 0 && (
              <span className="font-mono-timer hidden rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)] lg:inline-flex">
                {notifications.length}
              </span>
            )}
          </>
        )}
      </button>

      {open && (
        <div
          className="surface-card animate-modal fixed inset-x-4 top-[4.25rem] z-50 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2.5 sm:w-80"
          style={{ boxShadow: 'var(--shadow-float)' }}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
            <div className="min-w-0">
              <p className="font-serif-display text-sm font-semibold text-[var(--text-primary)]">Notifications</p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {hasUnread ? `${unreadCount} newly published` : 'Published admin tests'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {hasUnread && onMarkRead && (
                <button
                  type="button"
                  onClick={onMarkRead}
                  className="cursor-pointer text-[11px] font-semibold transition hover:underline"
                  style={{ color: 'var(--accent)' }}
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-xs text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:hidden"
              >
                ×
              </button>
            </div>
          </div>

          <div className="max-h-[min(20rem,calc(100vh-10rem))] divide-y divide-[var(--border-hairline)] overflow-y-auto sm:max-h-72">
            {notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-[var(--text-secondary)]">
                No admin-published tests yet.
              </p>
            ) : (
              notifications.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSelectNotification?.(item);
                  }}
                  className="flex w-full cursor-pointer items-start gap-2.5 px-4 py-3 text-left transition hover:bg-[var(--bg-subtle)]/70"
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.unread ? 'animate-pulse' : ''}`}
                    style={{ backgroundColor: item.unread ? 'var(--accent)' : 'var(--border-strong)' }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {cleanTestTitle(item.title)}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                      {item.topicLabel}
                      {item.subtopicLabel ? ` · ${item.subtopicLabel}` : ''}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <DifficultyBadge difficulty={item.difficulty} />
                      <span className="font-mono-timer text-[10px] text-[var(--text-muted)]">
                        {item.questionCount}Q · {item.durationMinutes}m
                      </span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
