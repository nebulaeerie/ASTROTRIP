import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import { useAuth } from './Auth'

const PAGE_SIZE = 10
const MAX_LEN = 2000

export function ConstellationIcon({ size = 18, active = false }) {
  const color = active ? '#aac4ff' : 'rgba(160,185,255,0.6)'
  const lineColor = active ? 'rgba(140,180,255,0.7)' : 'rgba(140,180,255,0.25)'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <line x1="5" y1="5" x2="19" y2="5" stroke={lineColor} strokeWidth="0.6" />
      <line x1="19" y1="5" x2="19" y2="19" stroke={lineColor} strokeWidth="0.6" />
      <line x1="19" y1="19" x2="5" y2="19" stroke={lineColor} strokeWidth="0.6" />
      <line x1="5" y1="19" x2="5" y2="5" stroke={lineColor} strokeWidth="0.6" />
      <line x1="5" y1="5" x2="19" y2="19" stroke={lineColor} strokeWidth="0.35" />
      <line x1="19" y1="5" x2="5" y2="19" stroke={lineColor} strokeWidth="0.35" />
      <circle cx="5" cy="5" r="2" fill={color} />
      <circle cx="19" cy="5" r="1.5" fill={color} />
      <circle cx="19" cy="19" r="2" fill={color} />
      <circle cx="5" cy="19" r="1.5" fill={color} />
      <circle cx="12" cy="12" r="1.1" fill={color} opacity="0.6" />
    </svg>
  )
}

function CollapsedComment() {
  return (
    <div style={{ padding: '10px 14px', background: 'rgba(8,12,40,0.4)', border: '1px dashed rgba(100,140,255,0.2)', borderRadius: 10, fontStyle: 'italic', color: 'rgba(140,170,255,0.45)', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 8 }}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M2 12 L6 12 M18 12 L22 12 M12 2 L12 6 M12 18 L12 22" opacity="0.4" />
        <circle cx="12" cy="12" r="3" opacity="0.35" />
      </svg>
      this comment was collapsed by its author
    </div>
  )
}

function CommentItem({ comment, replies, currentUser, myLikes, mySaves, onRefresh, onSignIn }) {
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(comment.body || '')
  const [menuOpen, setMenuOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [replyOpen, setReplyOpen] = useState(false)
  const [replyText, setReplyText] = useState('')

  const isOwn = currentUser?.id === comment.user_id
  const isCollapsed = !!comment.deleted_at
  const isLiked = myLikes.has(comment.id)
  const isSaved = mySaves.has(comment.id)
  const displayName = comment.author || 'Anonymous'

  async function toggleLike() {
    if (!currentUser) { onSignIn(); return }
    if (isLiked) await supabase.from('comment_likes').delete().eq('comment_id', comment.id).eq('user_id', currentUser.id)
    else await supabase.from('comment_likes').insert({ comment_id: comment.id, user_id: currentUser.id })
    onRefresh()
  }
  async function toggleSave() {
    if (!currentUser) { onSignIn(); return }
    if (isSaved) await supabase.from('comment_saves').delete().eq('comment_id', comment.id).eq('user_id', currentUser.id)
    else await supabase.from('comment_saves').insert({ comment_id: comment.id, user_id: currentUser.id })
    onRefresh()
  }
  async function saveEdit() {
    const next = editText.trim()
    if (!next || next === comment.body) { setEditing(false); return }
    setBusy(true)
    await supabase.from('comments').update({ body: next.slice(0, MAX_LEN), edited_at: new Date().toISOString() }).eq('id', comment.id)
    setBusy(false)
    setEditing(false)
    onRefresh()
  }
  async function softDelete() {
    setBusy(true)
    await supabase.from('comments').update({ deleted_at: new Date().toISOString() }).eq('id', comment.id)
    setBusy(false)
    setMenuOpen(false)
    onRefresh()
  }
  async function report() {
    if (!currentUser) { onSignIn(); return }
    await supabase.from('comment_reports').insert({ comment_id: comment.id, reporter_id: currentUser.id, reason: 'user_reported' })
    setMenuOpen(false)
    onRefresh()
  }
  async function share() {
    const url = `${window.location.origin}${window.location.pathname}#comment-${comment.id}`
    if (navigator.share) { try { await navigator.share({ url, title: 'ASTROTRIP' }) } catch {} }
    else { try { await navigator.clipboard.writeText(url) } catch {} }
    setMenuOpen(false)
  }
  async function submitReply() {
    if (!currentUser) { onSignIn(); return }
    if (!replyText.trim()) return
    setBusy(true)
    const parentForReply = comment.parent_id || comment.id
    const isReplyToReply = !!comment.parent_id
    const prefix = isReplyToReply ? `@${displayName} ` : ''
    await supabase.from('comments').insert({
      target_type: comment.target_type,
      target_id: comment.target_id,
      parent_id: parentForReply,
      user_id: currentUser.id,
      author: currentUser.user_metadata?.username || currentUser.email?.split('@')[0] || 'User',
      body: (prefix + replyText.trim()).slice(0, MAX_LEN),
    })
    setBusy(false)
    setReplyText('')
    setReplyOpen(false)
    onRefresh()
  }

  return (
    <div id={`comment-${comment.id}`} style={{ display: 'flex', gap: 10, padding: '12px 0', borderBottom: '1px solid rgba(80,110,200,0.08)' }}>
      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(100,140,255,0.25)', border: '1px solid rgba(140,180,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ddeaff', fontSize: '0.75rem', flexShrink: 0 }}>
        {displayName[0]?.toUpperCase() || '?'}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
          <span style={{ color: '#c8d8ff', fontSize: '0.82rem', fontWeight: 500 }}>{displayName}</span>
          {comment.edited_at && !isCollapsed && <span style={{ color: 'rgba(140,170,255,0.4)', fontSize: '0.68rem' }}>edited</span>}
          <div style={{ marginLeft: 'auto', position: 'relative' }}>
            <button onClick={() => setMenuOpen(o => !o)} aria-label="More" style={{ background: 'transparent', border: 'none', color: 'rgba(140,170,255,0.5)', cursor: 'pointer', fontSize: '1rem', padding: '0 4px', lineHeight: 1 }}>⋯</button>
            {menuOpen && (
              <>
                <div onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 998 }} />
                <div style={{ position: 'absolute', right: 0, top: '100%', background: 'rgba(4,6,26,0.98)', border: '1px solid rgba(100,140,255,0.25)', borderRadius: 8, padding: 4, zIndex: 999, minWidth: 140, boxShadow: '0 8px 24px rgba(0,0,60,0.7)' }}>
                  <button onClick={share} style={menuBtn}>Share</button>
                  {isOwn && !isCollapsed && <button onClick={() => { setEditing(true); setMenuOpen(false) }} style={menuBtn}>Edit</button>}
                  {isOwn && !isCollapsed && <button onClick={softDelete} style={{ ...menuBtn, color: '#ff8888' }}>Delete</button>}
                  {!isOwn && !isCollapsed && <button onClick={report} style={{ ...menuBtn, color: '#ff8888' }}>Report</button>}
                </div>
              </>
            )}
          </div>
        </div>

        {isCollapsed ? <CollapsedComment /> : editing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <textarea value={editText} onChange={e => setEditText(e.target.value)} rows={3} maxLength={MAX_LEN} style={textarea} />
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={saveEdit} disabled={busy} style={{ ...smallBtn, background: 'rgba(100,140,255,0.2)', borderColor: 'rgba(100,140,255,0.5)', color: '#ddeaff' }}>Save</button>
              <button onClick={() => { setEditing(false); setEditText(comment.body) }} style={smallBtn}>Cancel</button>
            </div>
          </div>
        ) : (
          <div style={{ color: 'rgba(200,215,255,0.85)', fontSize: '0.86rem', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{comment.body}</div>
        )}

        {!isCollapsed && (
          <div style={{ display: 'flex', gap: 14, marginTop: 6, alignItems: 'center' }}>
            <button onClick={toggleLike} style={{ ...actionBtn, color: isLiked ? '#ff7788' : 'rgba(140,170,255,0.6)' }}>{isLiked ? '❤' : '♡'} {comment.like_count || 0}</button>
            <button onClick={toggleSave} style={{ ...actionBtn, color: isSaved ? '#ffcc44' : 'rgba(140,170,255,0.6)' }}>{isSaved ? '★' : '☆'}</button>
            <button onClick={() => setReplyOpen(o => !o)} style={actionBtn}>Reply</button>
          </div>
        )}

        {replyOpen && !isCollapsed && (
          <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <textarea value={replyText} onChange={e => setReplyText(e.target.value)} rows={2} maxLength={MAX_LEN} placeholder={`Reply to ${displayName}…`} style={textarea} />
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={submitReply} disabled={busy || !replyText.trim()} style={{ ...smallBtn, background: 'rgba(100,140,255,0.2)', borderColor: 'rgba(100,140,255,0.5)', color: '#ddeaff' }}>Reply</button>
              <button onClick={() => { setReplyOpen(false); setReplyText('') }} style={smallBtn}>Cancel</button>
            </div>
          </div>
        )}

        {replies.length > 0 && (
          <div style={{ marginTop: 10, paddingLeft: 14, borderLeft: '2px solid rgba(100,140,255,0.15)' }}>
            {replies.map(r => (
              <CommentItem key={r.id} comment={r} replies={[]} currentUser={currentUser} myLikes={myLikes} mySaves={mySaves} onRefresh={onRefresh} onSignIn={onSignIn} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const menuBtn = { display: 'block', width: '100%', textAlign: 'left', background: 'transparent', border: 'none', color: 'rgba(200,220,255,0.85)', padding: '6px 10px', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'inherit' }
const actionBtn = { background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'inherit', padding: '2px 4px' }
const smallBtn = { background: 'rgba(80,110,200,0.1)', border: '1px solid rgba(100,140,255,0.25)', color: 'rgba(200,220,255,0.8)', padding: '4px 10px', borderRadius: 6, cursor: 'pointer', fontSize: '0.75rem', fontFamily: 'inherit' }
const textarea = { width: '100%', background: 'rgba(8,12,40,0.6)', border: '1px solid rgba(100,140,255,0.2)', borderRadius: 8, padding: '8px 10px', color: '#ddeaff', fontSize: '0.85rem', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', resize: 'vertical' }

export default function CommentSection({ targetType, targetId, open, onClose }) {
  const { user, openSignIn } = useAuth()
  const [comments, setComments] = useState([])
  const [likes, setLikes] = useState(new Set())
  const [saves, setSaves] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function load() {
    setLoading(true)
    const { data: all } = await supabase.from('comments').select('*').eq('target_type', targetType).eq('target_id', targetId).order('created_at', { ascending: true })
    const list = all || []
    if (user) {
      const [{ data: lks }, { data: svs }] = await Promise.all([
        supabase.from('comment_likes').select('comment_id').eq('user_id', user.id),
        supabase.from('comment_saves').select('comment_id').eq('user_id', user.id),
      ])
      setLikes(new Set((lks || []).map(x => x.comment_id)))
      setSaves(new Set((svs || []).map(x => x.comment_id)))
    } else {
      setLikes(new Set()); setSaves(new Set())
    }
    const byParent = new Map()
    const tops = []
    list.forEach(c => {
      if (c.parent_id) {
        if (!byParent.has(c.parent_id)) byParent.set(c.parent_id, [])
        byParent.get(c.parent_id).push(c)
      } else tops.push(c)
    })
    tops.sort((a, b) => (b.like_count || 0) - (a.like_count || 0) || new Date(b.created_at) - new Date(a.created_at))
    setComments(tops.map(t => ({ ...t, replies: (byParent.get(t.id) || []).sort((a, b) => new Date(a.created_at) - new Date(b.created_at)) })))
    setLoading(false)
  }

  useEffect(() => { if (open) load() }, [targetType, targetId, open, user?.id])

  async function submit(e) {
    e.preventDefault()
    if (!user) { openSignIn(); return }
    if (!body.trim() || submitting) return
    setSubmitting(true); setError(null)
    const { error: err } = await supabase.from('comments').insert({
      target_type: targetType,
      target_id: targetId,
      user_id: user.id,
      author: user.user_metadata?.username || user.email?.split('@')[0] || 'User',
      body: body.trim().slice(0, MAX_LEN),
    })
    setSubmitting(false)
    if (err) {
      if (err.message?.toLowerCase().includes('rate limit')) setError('You can post 10 comments per 10 hours. Try again later.')
      else setError(err.message)
      return
    }
    setBody('')
    load()
  }

  if (!open) return null
  const visible = comments.slice(0, visibleCount)

  return (
    <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(80,110,200,0.15)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ color: 'rgba(120,160,255,0.55)', fontSize: '0.68rem', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
          Comments {comments.length > 0 && `· ${comments.length}`}
        </div>
        <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'rgba(160,185,255,0.5)', cursor: 'pointer', fontSize: '0.9rem', padding: '4px 8px' }}>✕</button>
      </div>

      {user ? (
        <form onSubmit={submit} style={{ marginBottom: 20 }}>
          <div style={{ fontSize: '0.75rem', color: 'rgba(160,185,255,0.55)', marginBottom: 6 }}>
            Commenting as <span style={{ color: '#c8d8ff' }}>{user.user_metadata?.username || user.email?.split('@')[0]}</span>
          </div>
          <textarea value={body} onChange={e => setBody(e.target.value)} rows={3} maxLength={MAX_LEN} placeholder="Share a thought…" style={{ ...textarea, marginBottom: 8 }} />
          {error && <div style={{ color: '#ff7777', fontSize: '0.78rem', marginBottom: 6 }}>{error}</div>}
          <button type="submit" disabled={submitting || !body.trim()} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(100,140,255,0.2)', border: '1px solid rgba(100,140,255,0.5)', color: '#ddeaff', padding: '7px 14px', borderRadius: 8, cursor: submitting || !body.trim() ? 'not-allowed' : 'pointer', opacity: submitting || !body.trim() ? 0.5 : 1, fontSize: '0.82rem', fontFamily: 'inherit' }}>
            <ConstellationIcon size={16} active={!submitting && !!body.trim()} />
            {submitting ? 'Posting…' : 'Post comment'}
          </button>
        </form>
      ) : (
        <div style={{ padding: '12px 16px', background: 'rgba(80,110,200,0.08)', border: '1px solid rgba(100,140,255,0.2)', borderRadius: 10, marginBottom: 20, fontSize: '0.85rem', color: 'rgba(180,200,255,0.75)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span>Sign in or sign up to join the conversation.</span>
          <button onClick={openSignIn} style={{ background: 'rgba(100,140,255,0.2)', border: '1px solid rgba(100,140,255,0.5)', color: '#ddeaff', padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'inherit' }}>Sign in</button>
        </div>
      )}

      {loading && <div style={{ color: 'rgba(160,185,255,0.4)', fontSize: '0.8rem', padding: '12px 0' }}>Loading…</div>}
      {!loading && comments.length === 0 && <div style={{ color: 'rgba(160,185,255,0.4)', fontSize: '0.82rem', padding: '8px 0 16px', fontStyle: 'italic' }}>No comments yet. Be the first.</div>}

      {visible.map(c => <CommentItem key={c.id} comment={c} replies={c.replies} currentUser={user} myLikes={likes} mySaves={saves} onRefresh={load} onSignIn={openSignIn} />)}

      {visibleCount < comments.length && (
        <div style={{ textAlign: 'center', marginTop: 12 }}>
          <button onClick={() => setVisibleCount(c => c + PAGE_SIZE)} style={{ background: 'rgba(80,110,200,0.1)', border: '1px solid rgba(100,140,255,0.25)', color: 'rgba(200,220,255,0.85)', padding: '8px 18px', borderRadius: 8, cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'inherit' }}>Load more</button>
        </div>
      )}
    </div>
  )
}