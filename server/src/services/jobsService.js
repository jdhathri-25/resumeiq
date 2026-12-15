const fetch = require('node-fetch');

const normalizeJob = (job) => ({
  id: job.id || String(Math.random()),
  title: job.title || 'Unknown Title',
  company: job.company?.display_name || 'Unknown Company',
  location: job.location?.display_name || 'Unknown Location',
  salary: job.salary_min && job.salary_max
    ? `${Math.round(job.salary_min / 1000)}k - ${Math.round(job.salary_max / 1000)}k`
    : job.salary_min
    ? `From ${Math.round(job.salary_min / 1000)}k`
    : 'Not specified',
  url: job.redirect_url || '#',
  description: job.description
    ? job.description.substring(0, 300) + (job.description.length > 300 ? '...' : '')
    : '',
  created: job.created || new Date().toISOString(),
  category: job.category?.label || '',
});

const searchJobs = async ({ keywords, location = 'India', country = 'in' }) => {
  try {
    const appId = process.env.ADZUNA_APP_ID;
    const appKey = process.env.ADZUNA_APP_KEY;

    if (!appId || !appKey || appId === '...' || appKey === '...') {
      console.warn('[Jobs] Adzuna API keys not configured, returning empty results');
      return [];
    }

    const params = new URLSearchParams({
      app_id: appId,
      app_key: appKey,
      what: keywords || '',
      where: location || 'India',
      results_per_page: '20',
      content_type: 'application/json',
    });

    const url = `https://api.adzuna.com/v1/api/jobs/${country}/search/1?${params}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      console.error('[Jobs] Adzuna API error:', response.status, response.statusText);
      return [];
    }

    const data = await response.json();
    const results = data.results || [];
    return results.map(normalizeJob);
  } catch (err) {
    console.error('[Jobs] searchJobs error:', err.message);
    return [];
  }
};

module.exports = { searchJobs };
