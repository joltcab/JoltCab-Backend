/**
 * SUPPORT CONTROLLER - PostgreSQL Implementation
 * Ticketing system with SLA tracking for customer support
 */

const { db } = require('../../db');
const { supportTickets, supportMessages, users, providers } = require('../../db/schema');
const { eq, and, desc, sql, gte, lte, inArray } = require('drizzle-orm');

/**
 * CREATE TICKET
 * Route: POST /admin/api/support/create
 */
exports.create_ticket = async (req, res) => {
  try {
    const { user_id, user_type, category, priority, subject, description } = req.body;

    if (!user_id || !category || !subject || !description) {
      return res.json({ success: false, message: 'Missing required fields' });
    }

    const newTicket = await db.insert(supportTickets).values({
      userId: user_type === 'user' ? user_id : null,
      providerId: user_type === 'provider' ? user_id : null,
      category: category,
      priority: priority || 'medium',
      subject: subject,
      description: description,
      status: 'open'
    }).returning();

    res.json({
      success: true,
      message: 'Support ticket created successfully',
      ticket: {
        id: newTicket[0].id,
        ticket_number: `#${newTicket[0].id.toString().padStart(6, '0')}`,
        status: newTicket[0].status
      }
    });

  } catch (error) {
    console.error('Create ticket error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * LIST TICKETS
 * Route: POST /admin/api/support/list
 */
exports.list_tickets = async (req, res) => {
  try {
    const { page = 1, limit = 50, status, priority, category, assigned_to } = req.body;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (status) conditions.push(eq(supportTickets.status, status));
    if (priority) conditions.push(eq(supportTickets.priority, priority));
    if (category) conditions.push(eq(supportTickets.category, category));
    if (assigned_to) conditions.push(eq(supportTickets.assignedTo, assigned_to));

    let query = db.select({
        ticket: supportTickets,
        user: { id: users.id, firstName: users.firstName, lastName: users.lastName },
        provider: { id: providers.id, firstName: providers.firstName, lastName: providers.lastName }
      })
      .from(supportTickets)
      .leftJoin(users, eq(supportTickets.userId, users.id))
      .leftJoin(providers, eq(supportTickets.providerId, providers.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const ticketsList = await query
      .orderBy(desc(supportTickets.createdAt))
      .limit(limitNum)
      .offset(offset);

    let countQuery = db.select({ count: sql<number>`count(*)` }).from(supportTickets);
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }
    const totalCount = await countQuery;

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      tickets: ticketsList.map(t => ({
        id: t.ticket.id,
        ticket_number: `#${t.ticket.id.toString().padStart(6, '0')}`,
        subject: t.ticket.subject,
        category: t.ticket.category,
        priority: t.ticket.priority,
        status: t.ticket.status,
        created_at: t.ticket.createdAt,
        user: t.user ? `${t.user.firstName} ${t.user.lastName}` : null,
        provider: t.provider ? `${t.provider.firstName} ${t.provider.lastName}` : null
      }))
    });

  } catch (error) {
    console.error('List tickets error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

/**
 * UPDATE TICKET STATUS
 * Route: POST /admin/api/support/update_status
 */
exports.update_ticket_status = async (req, res) => {
  try {
    const { ticket_id, status, assigned_to } = req.body;

    if (!ticket_id || !status) {
      return res.json({ success: false, message: 'Ticket ID and status required' });
    }

    const updateData = { status, updatedAt: new Date() };
    if (assigned_to) updateData.assignedTo = assigned_to;
    if (status === 'resolved') updateData.resolvedAt = new Date();

    const updated = await db.update(supportTickets)
      .set(updateData)
      .where(eq(supportTickets.id, ticket_id))
      .returning();

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      ticket: updated[0]
    });

  } catch (error) {
    console.error('Update ticket status error:', error);
    res.json({ success: false, message: 'Server error' });
  }
};

module.exports = exports;
