import Url from '../models/Url.js';
import Visit from '../models/Visit.js';

// @desc    Get analytics for a specific short URL
// @route   GET /api/analytics/:urlId
// @access  Private
export const getUrlAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { urlId } = req.params;

    // Verify ownership and existence
    const url = await Url.findOne({ _id: urlId, userId });
    if (!url) {
      return res.status(404).json({ message: 'URL not found or unauthorized' });
    }

    // Get all visits for this URL
    const visits = await Visit.find({ urlId }).sort({ timestamp: 1 });

    // Initialize daily clicks (past 7 days)
    const dailyClicks = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyClicks[dateStr] = 0;
    }

    // Initialize weekly clicks (past 4 weeks)
    const weeklyClicks = {};
    for (let i = 3; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i * 7);
      const startOfWeek = new Date(d);
      startOfWeek.setDate(d.getDate() - d.getDay()); // Sunday
      const label = `Wk of ${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      weeklyClicks[label] = 0;
    }

    // Initialize monthly clicks (past 6 months)
    const monthlyClicks = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      monthlyClicks[label] = 0;
    }

    // Populate counts
    visits.forEach((visit) => {
      const ts = new Date(visit.timestamp);

      // Daily
      const dailyLabel = ts.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dailyLabel in dailyClicks) {
        dailyClicks[dailyLabel]++;
      }

      // Weekly
      const startOfWeek = new Date(ts);
      startOfWeek.setDate(ts.getDate() - ts.getDay());
      const weeklyLabel = `Wk of ${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      if (weeklyLabel in weeklyClicks) {
        weeklyClicks[weeklyLabel]++;
      }

      // Monthly
      const monthlyLabel = ts.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      if (monthlyLabel in monthlyClicks) {
        monthlyClicks[monthlyLabel]++;
      }
    });

    // Get last 20 visits
    const recentVisits = await Visit.find({ urlId })
      .sort({ timestamp: -1 })
      .limit(20);

    res.json({
      url,
      totalClicks: url.clickCount,
      analytics: {
        daily: Object.entries(dailyClicks).map(([label, count]) => ({ label, count })),
        weekly: Object.entries(weeklyClicks).map(([label, count]) => ({ label, count })),
        monthly: Object.entries(monthlyClicks).map(([label, count]) => ({ label, count })),
      },
      recentVisits,
    });
  } catch (error) {
    next(error);
  }
};
