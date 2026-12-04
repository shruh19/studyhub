import express from 'express';
import Parser from 'rss-parser';

const router = express.Router();
const parser = new Parser({ timeout: 10000 });

const FEEDS = {
  pib: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
  thehindu: 'https://www.thehindu.com/news/national/feeder/default.rss',
  indianexpress: 'https://indianexpress.com/section/india/feed/',
  deccanherald: 'https://www.deccanherald.com/rss-feed/national/feed.xml',
  businessstandard: 'https://www.business-standard.com/rss/home_page_top_stories.rss',
  bbc: 'https://feeds.bbci.co.uk/news/world/asia/india/rss.xml',
};

router.get('/:feedId', async (req, res) => {
  const url = FEEDS[req.params.feedId];
  if (!url) {
    return res.status(404).json({ error: 'Unknown feed id' });
  }

  try {
    const feed = await parser.parseURL(url);
    const items = (feed.items || []).slice(0, 15).map((item) => ({
      title: item.title,
      link: item.link,
      pubDate: item.pubDate,
      summary: item.contentSnippet || item.summary || '',
    }));
    res.json({ title: feed.title, items });
  } catch (err) {
    res.status(500).json({ error: `Failed to fetch feed: ${err.message}` });
  }
});

router.get('/', (_req, res) => {
  res.json({ feeds: Object.keys(FEEDS) });
});

export default router;
