import { useState } from 'react';
import { fmtDuration } from '../services/api';
import { Card, SectionTitle, Badge, Btn, StatBox, AlertBox } from '../components/UI';

const LANG_FLAG = { en: '🇬🇧', ml: '🇮🇳', ar: '🇦🇪', hi: '🇮🇳' };

const TABS = [
  { id: 'overview',   label: '📊 Overview' },
  { id: 'transcript', label: '🎙️ Transcript' },
  { id: 'targeting',  label: '🎯 Ad Targeting' },
  { id: 'langs',      label: '🌐 Multi-language' },
  { id: 'json',       label: '💾 JSON' },
];

export default function ResultsPage({ data, onReset }) {
  const [tab, setTab]     = useState('overview');
  const [copied, setCopied] = useState(false);
  if (!data) return null;

  const { videoId, fileName, uploadedAt, transcript: tx, nlp, provider } = data;

  const cmsPayload = {
    videoId,
    uploadedAt,
    sourceFile: fileName,
    provider,
    language: tx?.language,
    duration: fmtDuration(tx?.duration),
    contentRating: nlp?.contentRating,
    topics: nlp?.topics,
    categories: nlp?.categories,
    adKeywords: nlp?.adKeywords,
    sentiment: nlp?.sentiment,
    targetRegions: nlp?.targetRegions,
    contentSummary: nlp?.contentSummary,
    adSlots: nlp?.adSlots,
    multilingualMeta: nlp?.multilingualMeta,
  };

  const copy = () => {
    navigator.clipboard.writeText(JSON.stringify(cmsPayload, null, 2));
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      {/* Nav */}
      <div style={{
        borderBottom: '1px solid var(--border)',
        padding: '14px 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🎬</span>
          <span style={{ fontWeight: 800, fontSize: 16 }}>VideoAI</span>
        </div>
        <Btn variant="secondary" onClick={onReset} style={{ padding: '8px 18px', fontSize: 13 }}>
          ← New Video
        </Btn>
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '36px 20px 80px' }}>

        {/* Success banner */}
        <div style={{
          background: 'var(--green-dim)', border: '1px solid var(--green)',
          borderRadius: 12, padding: '18px 22px',
          display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22,
        }} className="fade-up">
          <span style={{ fontSize: 36 }}>✅</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 18, color: 'var(--green)', marginBottom: 4 }}>
              Analysis Complete
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#1e5a28' }}>
              {videoId} &nbsp;·&nbsp; {new Date(uploadedAt).toLocaleString()} &nbsp;·&nbsp;
              via <strong style={{ color: 'var(--green)' }}>{provider === 'groq' ? 'Groq (Free)' : 'OpenAI'}</strong>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 22 }}
          className="fade-up">
          <StatBox icon="🌍" label="Language"  value={tx?.language} />
          <StatBox icon="⏱️" label="Duration"  value={fmtDuration(tx?.duration)} />
          <StatBox icon="💬" label="Sentiment" value={nlp?.sentiment} />
          <StatBox icon="🔞" label="Rating"    value={nlp?.contentRating} />
        </div>

        {/* Summary */}
        {nlp?.contentSummary && (
          <div style={{
            background: 'rgba(88,166,255,.05)', border: '1px solid rgba(88,166,255,.15)',
            borderRadius: 10, padding: '13px 18px', marginBottom: 22,
            color: 'var(--text-2)', fontSize: 14, lineHeight: 1.7, fontStyle: 'italic',
          }} className="fade-up">
            📝 &nbsp;{nlp.contentSummary}
          </div>
        )}

        {/* Tabs */}
        <div style={{
          display: 'flex', gap: 3, background: 'var(--bg-card)',
          border: '1px solid var(--border)', borderRadius: 10,
          padding: 4, marginBottom: 18, flexWrap: 'wrap',
        }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, minWidth: 'fit-content',
              padding: '8px 12px', borderRadius: 7, border: 'none',
              fontSize: 12, fontWeight: 600, cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              background: tab === t.id ? 'var(--blue)' : 'transparent',
              color: tab === t.id ? '#fff' : 'var(--text-3)',
              transition: 'all .2s',
            }}>{t.label}</button>
          ))}
        </div>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className="fade-in">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <Card>
                <SectionTitle icon="🏷️" color="var(--purple)">Topics</SectionTitle>
                {(nlp?.topics || []).map((t, i) => <Badge key={i} color="purple">{t}</Badge>)}
              </Card>
              <Card>
                <SectionTitle icon="📂" color="var(--green)">IAB Categories</SectionTitle>
                {(nlp?.categories || []).map((c, i) => <Badge key={i} color="green">{c}</Badge>)}
              </Card>
            </div>

            {/* Ad Slots */}
            {nlp?.adSlots && (
              <Card>
                <SectionTitle icon="📺" color="var(--blue)">Ad Slots</SectionTitle>
                <div style={{ display: 'flex', gap: 10 }}>
                  {Object.entries(nlp.adSlots).map(([slot, on]) => (
                    <div key={slot} style={{
                      flex: 1, textAlign: 'center', padding: '14px',
                      background: on ? 'var(--green-dim)' : 'var(--bg-raised)',
                      border: `1px solid ${on ? 'var(--green)' : 'var(--border)'}`,
                      borderRadius: 10,
                    }}>
                      <div style={{ fontSize: 22, marginBottom: 6 }}>
                        {slot === 'preRoll' ? '▶️' : slot === 'midRoll' ? '⏸️' : '⏹️'}
                      </div>
                      <div style={{
                        fontFamily: 'var(--font-mono)', fontSize: 10,
                        textTransform: 'uppercase', letterSpacing: '.08em',
                        color: on ? 'var(--green)' : 'var(--text-3)',
                      }}>{slot.replace('Roll', '-Roll')}</div>
                      <div style={{ fontSize: 11, marginTop: 4,
                        color: on ? 'var(--green)' : 'var(--text-3)' }}>
                        {on ? '✓ Enabled' : '✗ Off'}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <Card>
              <SectionTitle icon="🌍" color="var(--teal)">Target Regions</SectionTitle>
              {(nlp?.targetRegions || []).map((r, i) => <Badge key={i} color="teal">{r}</Badge>)}
            </Card>
          </div>
        )}

        {/* ── TRANSCRIPT ── */}
        {tab === 'transcript' && (
          <Card className="fade-in">
            <SectionTitle icon="🎙️" color="var(--blue)">Whisper Transcript</SectionTitle>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 11,
              color: 'var(--text-3)', marginBottom: 14,
            }}>
              {tx?.language} · {fmtDuration(tx?.duration)} · ~{(tx?.text || '').split(' ').length} words
            </div>
            <div style={{
              background: 'var(--bg-raised)', borderRadius: 10,
              padding: '18px', maxHeight: 460, overflowY: 'auto',
              border: '1px solid var(--border)',
            }}>
              <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.9,
                margin: 0, fontStyle: 'italic' }}>
                "{tx?.text || 'No transcript.'}"
              </p>
            </div>
          </Card>
        )}

        {/* ── AD TARGETING ── */}
        {tab === 'targeting' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className="fade-in">
            <Card>
              <SectionTitle icon="🎯" color="var(--orange)">Ad Keywords</SectionTitle>
              {(nlp?.adKeywords || []).map((k, i) => <Badge key={i} color="orange">{k}</Badge>)}
            </Card>

            <Card>
              <SectionTitle icon="📡" color="var(--blue)">Ad Decision Server Signals</SectionTitle>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { k: 'content_categories', v: (nlp?.categories || []).join(', '),      icon: '📂' },
                  { k: 'content_topics',     v: (nlp?.topics || []).slice(0,4).join(', '), icon: '🏷️' },
                  { k: 'ad_keywords',        v: (nlp?.adKeywords || []).slice(0,5).join(', '), icon: '🎯' },
                  { k: 'target_regions',     v: (nlp?.targetRegions || []).join(', '),    icon: '🌍' },
                  { k: 'content_sentiment',  v: nlp?.sentiment,                           icon: '💬' },
                  { k: 'device',             v: 'TV | Mobile | Desktop (runtime)',         icon: '📱' },
                  { k: 'user_location',      v: 'From request headers (runtime)',          icon: '📍' },
                  { k: 'time_of_day',        v: 'From request timestamp (runtime)',        icon: '⏰' },
                ].map((row, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: 12, alignItems: 'center',
                    background: 'var(--bg-raised)', borderRadius: 8,
                    padding: '11px 14px', border: '1px solid var(--border)',
                  }}>
                    <span style={{ fontSize: 16, flexShrink: 0 }}>{row.icon}</span>
                    <code style={{
                      minWidth: 170, flexShrink: 0,
                      fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--blue)',
                    }}>{row.k}</code>
                    <span style={{ color: 'var(--text-2)', fontSize: 13 }}>{row.v}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* ── MULTI-LANGUAGE ── */}
        {tab === 'langs' && (
          <Card className="fade-in">
            <SectionTitle icon="🌐" color="var(--blue)">Multi-language Metadata</SectionTitle>
            <p style={{ color: 'var(--text-3)', fontSize: 13, marginBottom: 18, lineHeight: 1.6 }}>
              Ad Decision Server selects language based on user region &amp; app language setting.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {nlp?.multilingualMeta && Object.entries(nlp.multilingualMeta).map(([lang, meta]) => (
                <div key={lang} style={{
                  background: 'var(--bg-raised)', border: '1px solid var(--border)',
                  borderRadius: 10, padding: '16px 18px',
                }}>
                  <div style={{
                    fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-3)',
                    textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 8,
                  }}>
                    {LANG_FLAG[lang] || '🌐'} {lang.toUpperCase()}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-1)', marginBottom: 5 }}>
                    {meta.title}
                  </div>
                  <div style={{ color: 'var(--text-2)', fontSize: 13, lineHeight: 1.6 }}>
                    {meta.description}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* ── JSON ── */}
        {tab === 'json' && (
          <Card className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <SectionTitle icon="💾" color="var(--green)">CMS JSON Payload</SectionTitle>
              <button onClick={copy} style={{
                background: copied ? 'var(--green-dim)' : 'var(--bg-raised)',
                border: `1px solid ${copied ? 'var(--green)' : 'var(--border-hi)'}`,
                borderRadius: 7, padding: '7px 14px',
                color: copied ? 'var(--green)' : 'var(--text-2)',
                fontSize: 12, fontWeight: 600, cursor: 'pointer',
                fontFamily: 'var(--font-mono)', transition: 'all .2s',
              }}>
                {copied ? '✓ Copied' : '📋 Copy'}
              </button>
            </div>
            <pre style={{
              background: 'var(--bg-base)', borderRadius: 10,
              padding: '18px', color: 'var(--green)',
              fontSize: 11, overflow: 'auto', maxHeight: 500,
              margin: 0, border: '1px solid var(--green-dim)',
              fontFamily: 'var(--font-mono)', lineHeight: 1.7,
            }}>
              {JSON.stringify(cmsPayload, null, 2)}
            </pre>
          </Card>
        )}

      </div>
    </div>
  );
}
