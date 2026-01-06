const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Get overview analytics (today's metrics)
 */
async function getOverview(req, res) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Visitors today (unique sessions active today)
    const visitorsToday = await prisma.user_sessions.count({
      where: {
        last_seen_at: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    // Logged-in users today
    const loggedInUsersToday = await prisma.user_sessions.count({
      where: {
        last_seen_at: {
          gte: today,
          lt: tomorrow,
        },
        is_guest: false,
      },
    });

    // Active users now (last 5 minutes, not logged out)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const activeUsersNow = await prisma.user_sessions.count({
      where: {
        logout_time: null,
        last_seen_at: {
          gte: fiveMinutesAgo,
        },
      },
    });

    // Revenue today
    const revenueEvents = await prisma.user_activity.findMany({
      where: {
        event_type: 'payment_success',
        event_time: {
          gte: today,
          lt: tomorrow,
        },
        amount: { not: null },
      },
      select: { amount: true },
    });

    const revenueToday = revenueEvents.reduce(
      (sum, e) => sum + Number(e.amount || 0),
      0
    );

    // Orders today
    const ordersToday = await prisma.user_activity.count({
      where: {
        event_type: 'payment_success',
        event_time: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    // Refunds today
    const refundsToday = await prisma.user_activity.count({
      where: {
        event_type: 'payment_failed',
        event_time: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    res.json({
      success: true,
      data: {
        visitors_today: visitorsToday,
        logged_in_users_today: loggedInUsersToday,
        active_users_now: activeUsersNow,
        revenue_today: revenueToday,
        orders_today: ordersToday,
        refunds_today: refundsToday,
      },
    });
  } catch (error) {
    console.error('Error fetching overview analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch overview analytics',
      message: error.message,
    });
  }
}

/**
 * Get conversion funnel data
 */
async function getFunnel(req, res) {
  try {
    const { startDate, endDate } = req.query;

    const start =
      startDate ? new Date(startDate) : new Date(Date.now() - 30 * 86400000);
    const end = endDate ? new Date(endDate) : new Date();

    const visitors = await prisma.user_sessions.count({
      where: {
        last_seen_at: {
          gte: start,
          lte: end,
        },
      },
    });

    const registered = await prisma.user_sessions.count({
      where: {
        last_seen_at: {
          gte: start,
          lte: end,
        },
        is_guest: false,
      },
    });

    const addedToCart = await prisma.user_activity.count({
      where: {
        event_type: 'add_to_cart',
        event_time: { gte: start, lte: end },
      },
    });

    const checkoutStarted = await prisma.user_activity.count({
      where: {
        event_type: 'checkout_started',
        event_time: { gte: start, lte: end },
      },
    });

    const paymentSuccess = await prisma.user_activity.count({
      where: {
        event_type: 'payment_success',
        event_time: { gte: start, lte: end },
      },
    });

    const dropOff = (curr, prev) =>
      prev === 0 ? 0 : Math.round(((prev - curr) / prev) * 100);

    const funnel = [
      { step: 'Visitors', count: visitors, dropOff: 0 },
      {
        step: 'Registered Users',
        count: registered,
        dropOff: dropOff(registered, visitors),
      },
      {
        step: 'Added to Cart',
        count: addedToCart,
        dropOff: dropOff(addedToCart, registered),
      },
      {
        step: 'Checkout Started',
        count: checkoutStarted,
        dropOff: dropOff(checkoutStarted, addedToCart),
      },
      {
        step: 'Payment Success',
        count: paymentSuccess,
        dropOff: dropOff(paymentSuccess, checkoutStarted),
      },
    ];

    res.json({
      success: true,
      data: {
        funnel,
        overall_conversion:
          visitors > 0 ? Number(((paymentSuccess / visitors) * 100).toFixed(2)) : 0,
      },
    });
  } catch (error) {
    console.error('Error fetching funnel data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch funnel data',
      message: error.message,
    });
  }
}

/**
 * Get user analytics
 */
async function getUserAnalytics(req, res) {
  try {
    const start = new Date(Date.now() - 7 * 86400000);
    const end = new Date();

    const dateMap = new Map();

    const logins = await prisma.user_activity.findMany({
      where: {
        event_type: 'login_success',
        event_time: { gte: start, lte: end },
      },
      select: { event_time: true },
    });

    logins.forEach(({ event_time }) => {
      const date = event_time.toISOString().split('T')[0];
      dateMap.set(date, {
        date,
        logins: (dateMap.get(date)?.logins || 0) + 1,
        registrations: dateMap.get(date)?.registrations || 0,
        password_changes: dateMap.get(date)?.password_changes || 0,
      });
    });

    const registrations = await prisma.user_activity.findMany({
      where: {
        event_type: { in: ['register_email', 'register_google'] },
        event_time: { gte: start, lte: end },
      },
      select: { event_time: true },
    });

    registrations.forEach(({ event_time }) => {
      const date = event_time.toISOString().split('T')[0];
      const row = dateMap.get(date) || {
        date,
        logins: 0,
        registrations: 0,
        password_changes: 0,
      };
      row.registrations++;
      dateMap.set(date, row);
    });

    const passwordChanges = await prisma.user_audit_log.findMany({
      where: {
        action_type: 'password_changed',
        created_at: { gte: start, lte: end },
      },
      select: { created_at: true },
    });

    passwordChanges.forEach(({ created_at }) => {
      const date = created_at.toISOString().split('T')[0];
      const row = dateMap.get(date) || {
        date,
        logins: 0,
        registrations: 0,
        password_changes: 0,
      };
      row.password_changes++;
      dateMap.set(date, row);
    });

    const dailyStats = Array.from(dateMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    const guest = await prisma.user_activity.count({
      where: { is_guest: true, event_time: { gte: start, lte: end } },
    });

    const registered = await prisma.user_activity.count({
      where: { is_guest: false, event_time: { gte: start, lte: end } },
    });

    res.json({
      success: true,
      data: {
        daily_stats: dailyStats,
        guest_vs_registered: {
          guest,
          registered,
          total: guest + registered,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching user analytics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user analytics',
      message: error.message,
    });
  }
}

/**
 * Get revenue trend
 */
async function getRevenueTrend(req, res) {
  try {
    const months = Number(req.query.months || 5);
    const now = new Date();

    const data = [];

    for (let i = months - 1; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);

      const events = await prisma.user_activity.findMany({
        where: {
          event_type: 'payment_success',
          event_time: { gte: start, lte: end },
        },
        select: { amount: true },
      });

      const revenue = events.reduce(
        (sum, e) => sum + Number(e.amount || 0),
        0
      );

      data.push({
        month: start.toLocaleString('default', { month: 'short' }),
        revenue,
      });
    }

    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching revenue trend:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch revenue trend',
      message: error.message,
    });
  }
}

module.exports = {
  getOverview,
  getFunnel,
  getUserAnalytics,
  getRevenueTrend,
};
