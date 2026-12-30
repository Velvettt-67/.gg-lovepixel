import { Router, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import { db, checkRateLimit, type SupportTicketRecord, type SupportMessageRecord } from '../db.js';
import { getSessionFromReq, isUserAdmin } from './auth.js';
import { getClientIp, isValidTicketId } from '../security.js';

export const supportRouter = Router();

const MAX_CATEGORY_LEN = 60;
const MAX_SUBJECT_LEN = 150;
const MAX_GUEST_NAME_LEN = 80;
const MAX_GUEST_EMAIL_LEN = 120;
const MAX_MESSAGE_LEN = 3000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function paramStr(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] || '';
  return val || '';
}

function getClientKey(req: Request): string {
  return getClientIp(req);
}

function timingSafeTokenEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Strip private authentication tokens before returning ticket records to any client.
 */
function sanitizeTicket(ticket: SupportTicketRecord): Omit<SupportTicketRecord, 'guest_token'> {
  const { guest_token: _omitted, ...safe } = ticket;
  void _omitted;
  return safe;
}

// Middleware to require admin authorization
function requireAdmin(req: Request, res: Response, next: () => void) {
  const session = getSessionFromReq(req);
  if (!session || !isUserAdmin(session.user_id)) {
    console.warn(`[Security][Support] Denied admin access attempt from IP ${getClientKey(req)} user=${session?.user_id || 'anonymous'}`);
    res.status(403).json({
      error: 'Access denied. You do not have administrator permissions for the LovePixels Inbox.',
    });
    return;
  }
  next();
}

/**
 * POST /api/support/tickets
 * Visitor submits a question or reports an issue
 */
supportRouter.post('/tickets', (req: Request, res: Response) => {
  const retrySec = checkRateLimit(`ticket:${getClientKey(req)}`, 5, 10 * 60 * 1000);
  if (retrySec > 0) {
    console.warn(`[Security][Support] Rate limited ticket creation from IP ${getClientKey(req)}`);
    res.status(429).json({
      error: `Too many requests. Please wait ${retrySec}s before submitting another ticket.`,
    });
    return;
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { category, subject, message, guest_name, guest_email } = body;

  if (!category || typeof category !== 'string' || !category.trim()) {
    res.status(400).json({ error: 'Please select a category.' });
    return;
  }
  if (category.trim().length > MAX_CATEGORY_LEN) {
    res.status(400).json({ error: `Category must be ${MAX_CATEGORY_LEN} characters or fewer.` });
    return;
  }
  if (!subject || typeof subject !== 'string' || !subject.trim()) {
    res.status(400).json({ error: 'Please enter a subject.' });
    return;
  }
  if (subject.trim().length > MAX_SUBJECT_LEN) {
    res.status(400).json({ error: `Subject must be ${MAX_SUBJECT_LEN} characters or fewer.` });
    return;
  }
  if (!message || typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'Please enter your message.' });
    return;
  }
  if (message.trim().length > MAX_MESSAGE_LEN) {
    res.status(400).json({ error: `Message must be ${MAX_MESSAGE_LEN} characters or fewer.` });
    return;
  }

  const cleanEmail = guest_email ? String(guest_email).trim() : null;
  if (cleanEmail && (cleanEmail.length > MAX_GUEST_EMAIL_LEN || !EMAIL_RE.test(cleanEmail))) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const session = getSessionFromReq(req);
  const now = Date.now();
  const ticketId = `tick_${crypto.randomBytes(8).toString('hex')}`;
  const messageId = `msg_${crypto.randomBytes(8).toString('hex')}`;

  let userId: string | null = null;
  let userTag: string | null = null;
  let userAvatar: string | null = null;
  let guestToken: string | null = null;
  let cleanGuestName: string | null = null;

  if (session) {
    userId = session.user_id;
    userTag = session.global_name ? `${session.global_name} (@${session.username})` : session.username;
    userAvatar = session.avatar;
  } else {
    // Unauthenticated guest ticket
    if (!guest_name || typeof guest_name !== 'string' || !guest_name.trim()) {
      res.status(400).json({ error: 'Please provide your name or log in with Discord.' });
      return;
    }
    cleanGuestName = guest_name.trim();
    if (cleanGuestName.length > MAX_GUEST_NAME_LEN) {
      res.status(400).json({ error: `Name must be ${MAX_GUEST_NAME_LEN} characters or fewer.` });
      return;
    }
    guestToken = crypto.randomBytes(24).toString('hex');
  }

  // Insert ticket
  db.prepare(`
    INSERT INTO support_tickets (
      id, user_id, user_tag, user_avatar, guest_name, guest_email, guest_token,
      category, subject, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)
  `).run(
    ticketId,
    userId,
    userTag,
    userAvatar,
    cleanGuestName,
    cleanEmail,
    guestToken,
    category.trim(),
    subject.trim(),
    now,
    now
  );

  // Insert initial message
  db.prepare(`
    INSERT INTO support_messages (
      id, ticket_id, sender_type, sender_id, sender_name, sender_avatar, content, created_at
    ) VALUES (?, ?, 'visitor', ?, ?, ?, ?, ?)
  `).run(
    messageId,
    ticketId,
    userId,
    userTag || cleanGuestName || 'Visitor',
    userAvatar,
    message.trim(),
    now
  );

  res.json({
    success: true,
    ticketId,
    guestToken,
    message: 'Support ticket submitted successfully.',
  });
});

/**
 * GET /api/support/my-tickets
 * Returns tickets belonging to the currently logged in Discord member
 */
supportRouter.get('/my-tickets', (req: Request, res: Response) => {
  const session = getSessionFromReq(req);
  if (!session) {
    res.json({ tickets: [] });
    return;
  }

  const tickets = db
    .prepare('SELECT * FROM support_tickets WHERE user_id = ? ORDER BY updated_at DESC')
    .all(session.user_id) as unknown as SupportTicketRecord[];

  res.json({ tickets: tickets.map(sanitizeTicket) });
});

/**
 * GET /api/support/tickets/:ticketId
 * Returns conversation details for a specific ticket (accessible by owner or admin)
 */
supportRouter.get('/tickets/:ticketId', (req: Request, res: Response) => {
  const ticketId = paramStr(req.params.ticketId);
  if (!isValidTicketId(ticketId)) {
    res.status(400).json({ error: 'Invalid ticket ID.' });
    return;
  }
  const rawToken = typeof req.query.guestToken === 'string' ? req.query.guestToken : undefined;
  const guestToken = rawToken && rawToken.length <= 128 ? rawToken : undefined;
  const session = getSessionFromReq(req);

  const ticket = db
    .prepare('SELECT * FROM support_tickets WHERE id = ?')
    .get(ticketId) as unknown as SupportTicketRecord | undefined;

  if (!ticket) {
    res.status(404).json({ error: 'Ticket not found.' });
    return;
  }

  // Check access authorization (constant-time token check)
  const isAdmin = session && isUserAdmin(session.user_id);
  const isOwner = session && ticket.user_id === session.user_id;
  const isGuestAuth = timingSafeTokenEqual(guestToken, ticket.guest_token);

  if (!isAdmin && !isOwner && !isGuestAuth) {
    res.status(403).json({ error: 'You do not have permission to view this ticket.' });
    return;
  }

  const messages = db
    .prepare('SELECT * FROM support_messages WHERE ticket_id = ? ORDER BY created_at ASC')
    .all(ticketId) as unknown as SupportMessageRecord[];

  res.json({
    ticket: sanitizeTicket(ticket),
    messages,
  });
});

/**
 * POST /api/support/tickets/:ticketId/messages
 * Visitor sends a follow-up message in their ticket thread
 */
supportRouter.post('/tickets/:ticketId/messages', (req: Request, res: Response) => {
  const retrySec = checkRateLimit(`reply:${getClientKey(req)}`, 10, 60 * 1000);
  if (retrySec > 0) {
    res.status(429).json({
      error: `Please wait ${retrySec}s before sending another reply.`,
    });
    return;
  }

  const ticketId = paramStr(req.params.ticketId);
  if (!isValidTicketId(ticketId)) {
    res.status(400).json({ error: 'Invalid ticket ID.' });
    return;
  }
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { content, guestToken } = body;

  if (!content || typeof content !== 'string' || !content.trim()) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }
  if (content.trim().length > MAX_MESSAGE_LEN) {
    res.status(400).json({ error: `Message must be ${MAX_MESSAGE_LEN} characters or fewer.` });
    return;
  }

  const ticket = db
    .prepare('SELECT * FROM support_tickets WHERE id = ?')
    .get(ticketId) as unknown as SupportTicketRecord | undefined;

  if (!ticket) {
    res.status(404).json({ error: 'Ticket not found.' });
    return;
  }

  const session = getSessionFromReq(req);
  const isOwner = session && ticket.user_id === session.user_id;
  const isGuestAuth = timingSafeTokenEqual(
    typeof guestToken === 'string' ? guestToken : undefined,
    ticket.guest_token
  );

  if (!isOwner && !isGuestAuth) {
    res.status(403).json({ error: 'You do not have permission to reply to this ticket.' });
    return;
  }

  const now = Date.now();
  const messageId = `msg_${crypto.randomBytes(8).toString('hex')}`;
  const senderName = isOwner
    ? (session!.global_name || session!.username)
    : (ticket.guest_name || 'Visitor');
  const senderAvatar = isOwner ? session!.avatar : null;
  const senderId = isOwner ? session!.user_id : null;

  db.prepare(`
    INSERT INTO support_messages (
      id, ticket_id, sender_type, sender_id, sender_name, sender_avatar, content, created_at
    ) VALUES (?, ?, 'visitor', ?, ?, ?, ?, ?)
  `).run(
    messageId,
    ticketId,
    senderId,
    senderName,
    senderAvatar,
    content.trim(),
    now
  );

  db.prepare('UPDATE support_tickets SET updated_at = ?, status = ? WHERE id = ?').run(
    now,
    ticket.status === 'resolved' ? 'open' : ticket.status,
    ticketId
  );

  res.json({
    success: true,
    message: {
      id: messageId,
      ticket_id: ticketId,
      sender_type: 'visitor',
      sender_id: senderId,
      sender_name: senderName,
      sender_avatar: senderAvatar,
      content: content.trim(),
      created_at: now,
    },
  });
});

// =========================================================================
// OWNER / ADMIN ENDPOINTS (PROTECTED BY SERVER-SIDE ALLOWLIST)
// =========================================================================

/**
 * GET /api/support/admin/tickets
 * Admin lists all tickets with optional status filter (single aggregate query)
 */
supportRouter.get('/admin/tickets', requireAdmin, (req: Request, res: Response) => {
  const statusFilter = req.query.status as string | undefined;

  let whereClause = '';
  const params: string[] = [];

  if (statusFilter && ['open', 'in_progress', 'resolved'].includes(statusFilter)) {
    whereClause = 'WHERE t.status = ?';
    params.push(statusFilter);
  }

  const rows = db.prepare(`
    SELECT
      t.*,
      (SELECT COUNT(*) FROM support_messages m WHERE m.ticket_id = t.id) AS messageCount,
      (SELECT m.content FROM support_messages m WHERE m.ticket_id = t.id ORDER BY m.created_at DESC LIMIT 1) AS lastMessageContent
    FROM support_tickets t
    ${whereClause}
    ORDER BY t.updated_at DESC
  `).all(...params) as unknown as Array<
    SupportTicketRecord & { messageCount: number; lastMessageContent: string | null }
  >;

  const enriched = rows.map((row) => {
    const { lastMessageContent, messageCount, ...ticket } = row;
    return {
      ...sanitizeTicket(ticket),
      messageCount: Number(messageCount || 0),
      lastMessageExcerpt: lastMessageContent ? lastMessageContent.slice(0, 100) : '',
    };
  });

  res.json({ tickets: enriched });
});

/**
 * GET /api/support/admin/tickets/:ticketId
 * Admin gets full ticket conversation
 */
supportRouter.get('/admin/tickets/:ticketId', requireAdmin, (req: Request, res: Response) => {
  const ticketId = paramStr(req.params.ticketId);
  if (!isValidTicketId(ticketId)) {
    res.status(400).json({ error: 'Invalid ticket ID.' });
    return;
  }
  const ticket = db
    .prepare('SELECT * FROM support_tickets WHERE id = ?')
    .get(ticketId) as unknown as SupportTicketRecord | undefined;

  if (!ticket) {
    res.status(404).json({ error: 'Ticket not found.' });
    return;
  }

  const messages = db
    .prepare('SELECT * FROM support_messages WHERE ticket_id = ? ORDER BY created_at ASC')
    .all(ticketId) as unknown as SupportMessageRecord[];

  res.json({ ticket: sanitizeTicket(ticket), messages });
});

/**
 * POST /api/support/admin/tickets/:ticketId/reply
 * Admin sends reply to visitor
 */
supportRouter.post('/admin/tickets/:ticketId/reply', requireAdmin, (req: Request, res: Response) => {
  const ticketId = paramStr(req.params.ticketId);
  if (!isValidTicketId(ticketId)) {
    res.status(400).json({ error: 'Invalid ticket ID.' });
    return;
  }
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { content } = body;

  if (!content || typeof content !== 'string' || !content.trim()) {
    res.status(400).json({ error: 'Reply content cannot be empty.' });
    return;
  }
  if (content.trim().length > MAX_MESSAGE_LEN) {
    res.status(400).json({ error: `Reply must be ${MAX_MESSAGE_LEN} characters or fewer.` });
    return;
  }

  const ticket = db
    .prepare('SELECT * FROM support_tickets WHERE id = ?')
    .get(ticketId) as unknown as SupportTicketRecord | undefined;

  if (!ticket) {
    res.status(404).json({ error: 'Ticket not found.' });
    return;
  }

  const session = getSessionFromReq(req)!;
  const now = Date.now();
  const messageId = `msg_${crypto.randomBytes(8).toString('hex')}`;
  const senderName = session.global_name || session.username || 'Staff Caretaker';

  db.prepare(`
    INSERT INTO support_messages (
      id, ticket_id, sender_type, sender_id, sender_name, sender_avatar, content, created_at
    ) VALUES (?, ?, 'admin', ?, ?, ?, ?, ?)
  `).run(
    messageId,
    ticketId,
    session.user_id,
    senderName,
    session.avatar,
    content.trim(),
    now
  );

  db.prepare("UPDATE support_tickets SET updated_at = ?, status = 'in_progress' WHERE id = ?").run(
    now,
    ticketId
  );

  res.json({
    success: true,
    message: {
      id: messageId,
      ticket_id: ticketId,
      sender_type: 'admin',
      sender_id: session.user_id,
      sender_name: senderName,
      sender_avatar: session.avatar,
      content: content.trim(),
      created_at: now,
    },
  });
});

/**
 * PATCH /api/support/admin/tickets/:ticketId/status
 * Admin updates ticket status
 */
supportRouter.patch('/admin/tickets/:ticketId/status', requireAdmin, (req: Request, res: Response) => {
  const ticketId = paramStr(req.params.ticketId);
  if (!isValidTicketId(ticketId)) {
    res.status(400).json({ error: 'Invalid ticket ID.' });
    return;
  }
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { status } = body;

  if (!status || !['open', 'in_progress', 'resolved'].includes(status)) {
    res.status(400).json({ error: 'Invalid status. Must be open, in_progress, or resolved.' });
    return;
  }

  const ticket = db
    .prepare('SELECT * FROM support_tickets WHERE id = ?')
    .get(ticketId) as unknown as SupportTicketRecord | undefined;

  if (!ticket) {
    res.status(404).json({ error: 'Ticket not found.' });
    return;
  }

  const now = Date.now();
  db.prepare('UPDATE support_tickets SET status = ?, updated_at = ? WHERE id = ?').run(
    status,
    now,
    ticketId
  );

  res.json({ success: true, status });
});
