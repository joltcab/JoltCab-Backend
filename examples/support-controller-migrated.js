/**
 * SUPPORT CONTROLLER - PostgreSQL/Drizzle Migration Examples
 * 
 * This file demonstrates migration of 6 support ticket functions:
 * 1. create_ticket - Create new support ticket
 * 2. list_tickets - List all tickets with filters
 * 3. get_ticket_detail - Get ticket with full message history
 * 4. add_ticket_message - Add message/response to ticket
 * 5. update_ticket_status - Update ticket status and assignment
 * 6. get_ticket_stats - Support analytics and SLA metrics
 * 
 * Pattern: Customer support ticketing system with SLA tracking
 */

const { db } = require('../db');
const { 
  supportTickets, users, providers, admins, trips
} = require('../db/schema');
const { eq, and, desc, sql, inArray, gte, lte, or } = require('drizzle-orm');

/**
 * Helper Functions
 */

function generateTicketNumber() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `TKT-${timestamp}-${random}`;
}

/**
 * CREATE TICKET
 * 
 * Create a new support ticket
 */
exports.create_ticket = async (req, res) => {
  try {
    const {
      subject,
      description,
      category,
      priority,
      submitted_by_type,
      user_id,
      provider_id,
      guest_email,
      guest_name,
      related_trip_id,
      attachments
    } = req.body;

    if (!subject || !description || !submitted_by_type) {
      return res.json({
        success: false,
        message: 'Subject, description and submitter type are required'
      });
    }

    // Validate submitter
    if (submitted_by_type === 'user' && !user_id) {
      return res.json({
        success: false,
        message: 'User ID required for user tickets'
      });
    }
    
    if (submitted_by_type === 'provider' && !provider_id) {
      return res.json({
        success: false,
        message: 'Provider ID required for provider tickets'
      });
    }

    if (submitted_by_type === 'guest' && !guest_email) {
      return res.json({
        success: false,
        message: 'Email required for guest tickets'
      });
    }

    const ticketNumber = generateTicketNumber();

    // Create ticket
    const newTicket = await db.insert(supportTickets).values({
      ticketNumber: ticketNumber,
      subject: subject.trim(),
      description: description,
      category: category || 'other',
      priority: priority || 'medium',
      status: 'open',
      submittedByType: submitted_by_type,
      userId: user_id || null,
      providerId: provider_id || null,
      guestEmail: guest_email || null,
      guestName: guest_name || null,
      relatedTripId: related_trip_id || null,
      attachments: attachments || [],
      messages: []
    }).returning();

    // TODO: Send notification to support team

    res.json({
      success: true,
      message: 'Support ticket created successfully',
      ticket: {
        id: newTicket[0].id,
        ticket_number: newTicket[0].ticketNumber,
        subject: newTicket[0].subject,
        status: newTicket[0].status,
        priority: newTicket[0].priority,
        created_at: newTicket[0].createdAt
      }
    });

  } catch (error) {
    console.error('Create ticket error:', error);
    res.json({
      success: false,
      message: 'Server error while creating ticket'
    });
  }
};

/**
 * LIST TICKETS
 * 
 * List tickets with filters (status, priority, category, assigned user)
 */
exports.list_tickets = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      status,
      priority,
      category,
      assigned_to,
      user_id,
      provider_id,
      search
    } = req.body;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    // Build query
    let query = db
      .select({
        ticket: supportTickets,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email
        },
        provider: {
          id: providers.id,
          firstName: providers.firstName,
          lastName: providers.lastName,
          email: providers.email
        },
        assignedAdmin: {
          id: admins.id,
          name: admins.name
        }
      })
      .from(supportTickets)
      .leftJoin(users, eq(supportTickets.userId, users.id))
      .leftJoin(providers, eq(supportTickets.providerId, providers.id))
      .leftJoin(admins, eq(supportTickets.assignedTo, admins.id));

    // Build conditions
    const conditions = [];
    
    if (status) {
      if (Array.isArray(status)) {
        conditions.push(inArray(supportTickets.status, status));
      } else {
        conditions.push(eq(supportTickets.status, status));
      }
    }

    if (priority) {
      conditions.push(eq(supportTickets.priority, priority));
    }

    if (category) {
      conditions.push(eq(supportTickets.category, category));
    }

    if (assigned_to) {
      conditions.push(eq(supportTickets.assignedTo, assigned_to));
    }

    if (user_id) {
      conditions.push(eq(supportTickets.userId, user_id));
    }

    if (provider_id) {
      conditions.push(eq(supportTickets.providerId, provider_id));
    }

    if (search) {
      conditions.push(
        or(
          sql`${supportTickets.subject} ILIKE ${`%${search}%`}`,
          sql`${supportTickets.ticketNumber} ILIKE ${`%${search}%`}`
        )
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const ticketsList = await query
      .orderBy(desc(supportTickets.priority), supportTickets.createdAt)
      .limit(limitNum)
      .offset(offset);

    // Get total count
    let countQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(supportTickets);

    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }

    const totalCount = await countQuery;

    res.json({
      success: true,
      page: pageNum,
      limit: limitNum,
      total: totalCount[0]?.count || 0,
      tickets: ticketsList.map(item => ({
        id: item.ticket.id,
        ticket_number: item.ticket.ticketNumber,
        subject: item.ticket.subject,
        category: item.ticket.category,
        priority: item.ticket.priority,
        status: item.ticket.status,
        submitter_type: item.ticket.submittedByType,
        submitter_name: item.user ? 
          `${item.user.firstName} ${item.user.lastName}` : 
          item.provider ? 
          `${item.provider.firstName} ${item.provider.lastName}` :
          item.ticket.guestName || 'Guest',
        submitter_email: item.user?.email || item.provider?.email || item.ticket.guestEmail,
        assigned_to: item.assignedAdmin?.name || 'Unassigned',
        message_count: Array.isArray(item.ticket.messages) ? item.ticket.messages.length : 0,
        escalated: item.ticket.escalated,
        created_at: item.ticket.createdAt,
        updated_at: item.ticket.updatedAt
      }))
    });

  } catch (error) {
    console.error('List tickets error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching tickets'
    });
  }
};

/**
 * GET TICKET DETAIL
 * 
 * Get full ticket details including message history
 */
exports.get_ticket_detail = async (req, res) => {
  try {
    const { ticket_id } = req.body;

    if (!ticket_id) {
      return res.json({
        success: false,
        message: 'Ticket ID required'
      });
    }

    const ticket = await db
      .select({
        ticket: supportTickets,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          phone: users.phone
        },
        provider: {
          id: providers.id,
          firstName: providers.firstName,
          lastName: providers.lastName,
          email: providers.email,
          phone: providers.phone
        },
        assignedAdmin: {
          id: admins.id,
          name: admins.name,
          email: admins.email
        },
        relatedTrip: {
          id: trips.id,
          uniqueId: trips.uniqueId,
          sourceAddress: trips.sourceAddress,
          destinationAddress: trips.destinationAddress
        }
      })
      .from(supportTickets)
      .leftJoin(users, eq(supportTickets.userId, users.id))
      .leftJoin(providers, eq(supportTickets.providerId, providers.id))
      .leftJoin(admins, eq(supportTickets.assignedTo, admins.id))
      .leftJoin(trips, eq(supportTickets.relatedTripId, trips.id))
      .where(eq(supportTickets.id, ticket_id))
      .limit(1);

    if (ticket.length === 0) {
      return res.json({
        success: false,
        message: 'Ticket not found'
      });
    }

    const t = ticket[0];

    res.json({
      success: true,
      ticket: {
        id: t.ticket.id,
        ticket_number: t.ticket.ticketNumber,
        subject: t.ticket.subject,
        description: t.ticket.description,
        category: t.ticket.category,
        priority: t.ticket.priority,
        status: t.ticket.status,
        department: t.ticket.department,
        submitter: {
          type: t.ticket.submittedByType,
          name: t.user ? 
            `${t.user.firstName} ${t.user.lastName}` : 
            t.provider ? 
            `${t.provider.firstName} ${t.provider.lastName}` :
            t.ticket.guestName,
          email: t.user?.email || t.provider?.email || t.ticket.guestEmail,
          phone: t.user?.phone || t.provider?.phone
        },
        assigned_to: t.assignedAdmin ? {
          id: t.assignedAdmin.id,
          name: t.assignedAdmin.name,
          email: t.assignedAdmin.email
        } : null,
        related_trip: t.relatedTrip ? {
          id: t.relatedTrip.id,
          unique_id: t.relatedTrip.uniqueId,
          route: `${t.relatedTrip.sourceAddress} → ${t.relatedTrip.destinationAddress}`
        } : null,
        messages: t.ticket.messages || [],
        attachments: t.ticket.attachments || [],
        tags: t.ticket.tags || [],
        sla_metrics: {
          first_response_at: t.ticket.firstResponseAt,
          response_time_minutes: t.ticket.responseTimeMinutes,
          resolved_at: t.ticket.resolvedAt,
          resolution_time_hours: t.ticket.resolutionTimeHours
        },
        escalated: t.ticket.escalated,
        escalated_at: t.ticket.escalatedAt,
        customer_satisfaction: {
          rating: t.ticket.customerSatisfactionRating,
          feedback: t.ticket.customerFeedback
        },
        internal_notes: t.ticket.internalNotes,
        created_at: t.ticket.createdAt,
        updated_at: t.ticket.updatedAt
      }
    });

  } catch (error) {
    console.error('Get ticket detail error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching ticket'
    });
  }
};

/**
 * ADD TICKET MESSAGE
 * 
 * Add a message/response to a ticket
 */
exports.add_ticket_message = async (req, res) => {
  try {
    const {
      ticket_id,
      sender_type,
      sender_id,
      sender_model,
      message,
      is_internal_note,
      attachments
    } = req.body;

    if (!ticket_id || !sender_type || !message) {
      return res.json({
        success: false,
        message: 'Ticket ID, sender type and message are required'
      });
    }

    // Get current ticket
    const ticket = await db
      .select()
      .from(supportTickets)
      .where(eq(supportTickets.id, ticket_id))
      .limit(1);

    if (ticket.length === 0) {
      return res.json({
        success: false,
        message: 'Ticket not found'
      });
    }

    const currentMessages = ticket[0].messages || [];
    
    const newMessage = {
      sender_type: sender_type,
      sender: sender_id || 0,
      sender_model: sender_model || '',
      message: message,
      attachments: attachments || [],
      is_internal_note: is_internal_note || false,
      created_at: new Date()
    };

    currentMessages.push(newMessage);

    // Update ticket
    const updateData = {
      messages: currentMessages,
      updatedAt: new Date()
    };

    // Track first response time if this is admin's first response
    if (sender_type === 'admin' && !is_internal_note && !ticket[0].firstResponseAt) {
      const responseTime = (new Date() - new Date(ticket[0].createdAt)) / (1000 * 60);
      updateData.firstResponseAt = new Date();
      updateData.responseTimeMinutes = responseTime.toString();
    }

    // Auto-update status if customer replies
    if (sender_type === 'customer' && ticket[0].status === 'waiting_customer') {
      updateData.status = 'in_progress';
    }

    await db
      .update(supportTickets)
      .set(updateData)
      .where(eq(supportTickets.id, ticket_id));

    // TODO: Send notification to relevant parties

    res.json({
      success: true,
      message: 'Message added successfully'
    });

  } catch (error) {
    console.error('Add ticket message error:', error);
    res.json({
      success: false,
      message: 'Server error while adding message'
    });
  }
};

/**
 * UPDATE TICKET STATUS
 * 
 * Update ticket status, assignment, priority
 */
exports.update_ticket_status = async (req, res) => {
  try {
    const {
      ticket_id,
      status,
      priority,
      assigned_to,
      department,
      escalate,
      escalated_to,
      internal_notes
    } = req.body;

    if (!ticket_id) {
      return res.json({
        success: false,
        message: 'Ticket ID required'
      });
    }

    const updateData = { updatedAt: new Date() };

    if (status) {
      updateData.status = status;
      
      // Track resolution/closure time
      if (status === 'resolved' && !updateData.resolvedAt) {
        updateData.resolvedAt = new Date();
        
        // Calculate resolution time
        const ticket = await db
          .select({ createdAt: supportTickets.createdAt })
          .from(supportTickets)
          .where(eq(supportTickets.id, ticket_id))
          .limit(1);
        
        if (ticket.length > 0) {
          const resolutionHours = (new Date() - new Date(ticket[0].createdAt)) / (1000 * 60 * 60);
          updateData.resolutionTimeHours = resolutionHours.toString();
        }
      }
      
      if (status === 'closed') {
        updateData.closedAt = new Date();
      }
    }

    if (priority) updateData.priority = priority;
    if (assigned_to !== undefined) updateData.assignedTo = assigned_to;
    if (department) updateData.department = department;
    if (internal_notes) updateData.internalNotes = internal_notes;

    if (escalate) {
      updateData.escalated = true;
      updateData.escalatedAt = new Date();
      updateData.priority = 'urgent';
      if (escalated_to) updateData.escalatedTo = escalated_to;
    }

    const updated = await db
      .update(supportTickets)
      .set(updateData)
      .where(eq(supportTickets.id, ticket_id))
      .returning();

    if (updated.length === 0) {
      return res.json({
        success: false,
        message: 'Ticket not found'
      });
    }

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      ticket: {
        id: updated[0].id,
        status: updated[0].status,
        priority: updated[0].priority,
        escalated: updated[0].escalated
      }
    });

  } catch (error) {
    console.error('Update ticket status error:', error);
    res.json({
      success: false,
      message: 'Server error while updating ticket'
    });
  }
};

/**
 * GET TICKET STATS
 * 
 * Support analytics and SLA metrics
 */
exports.get_ticket_stats = async (req, res) => {
  try {
    const { date_from, date_to, admin_id } = req.body;

    // Build date conditions
    const conditions = [];
    if (date_from) conditions.push(gte(supportTickets.createdAt, new Date(date_from)));
    if (date_to) conditions.push(lte(supportTickets.createdAt, new Date(date_to)));
    if (admin_id) conditions.push(eq(supportTickets.assignedTo, admin_id));

    // Overall stats
    const stats = await db
      .select({
        total: sql<number>`count(*)`,
        open: sql<number>`count(CASE WHEN ${supportTickets.status} = 'open' THEN 1 END)`,
        inProgress: sql<number>`count(CASE WHEN ${supportTickets.status} = 'in_progress' THEN 1 END)`,
        resolved: sql<number>`count(CASE WHEN ${supportTickets.status} = 'resolved' THEN 1 END)`,
        closed: sql<number>`count(CASE WHEN ${supportTickets.status} = 'closed' THEN 1 END)`,
        escalated: sql<number>`count(CASE WHEN ${supportTickets.escalated} = true THEN 1 END)`,
        avgResponseTime: sql<string>`avg(${supportTickets.responseTimeMinutes})`,
        avgResolutionTime: sql<string>`avg(${supportTickets.resolutionTimeHours})`,
        avgSatisfaction: sql<string>`avg(${supportTickets.customerSatisfactionRating})`
      })
      .from(supportTickets)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    // Stats by category
    const categoryStats = await db
      .select({
        category: supportTickets.category,
        count: sql<number>`count(*)`
      })
      .from(supportTickets)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(supportTickets.category);

    // Stats by priority
    const priorityStats = await db
      .select({
        priority: supportTickets.priority,
        count: sql<number>`count(*)`
      })
      .from(supportTickets)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(supportTickets.priority);

    res.json({
      success: true,
      period: {
        from: date_from || 'All time',
        to: date_to || 'Present'
      },
      overall: {
        total_tickets: stats[0]?.total || 0,
        open_tickets: stats[0]?.open || 0,
        in_progress: stats[0]?.inProgress || 0,
        resolved: stats[0]?.resolved || 0,
        closed: stats[0]?.closed || 0,
        escalated: stats[0]?.escalated || 0,
        resolution_rate: stats[0]?.total > 0 ?
          (((stats[0].resolved + stats[0].closed) / stats[0].total) * 100).toFixed(2) : '0.00'
      },
      sla_metrics: {
        avg_response_time_minutes: parseFloat(stats[0]?.avgResponseTime || '0').toFixed(2),
        avg_resolution_time_hours: parseFloat(stats[0]?.avgResolutionTime || '0').toFixed(2),
        avg_satisfaction_rating: parseFloat(stats[0]?.avgSatisfaction || '0').toFixed(2)
      },
      by_category: categoryStats,
      by_priority: priorityStats
    });

  } catch (error) {
    console.error('Get ticket stats error:', error);
    res.json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
};
