import { useState, useEffect } from "react";
import { Hash, TrendingUp } from "lucide-react";
import { dbUtils } from '../utils/database';

export default function TrendingHashtags({ onHashtagClick }) {
  const [trendingHashtags, setTrendingHashtags] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrendingHashtags();
  }, []);

  const fetchTrendingHashtags = async () => {
    try {
      setLoading(true);
      const posts = await dbUtils.getAllPosts();
      
      // Extract and count all hashtags
      const hashtagCount = {};
      posts.forEach(post => {
        if (post.hashtags && Array.isArray(post.hashtags)) {
          post.hashtags.forEach(hashtag => {
            const cleanTag = hashtag.replace('#', '');
            hashtagCount[cleanTag] = (hashtagCount[cleanTag] || 0) + 1;
          });
        }
      });

      // Sort hashtags by frequency and get top 10
      const sortedHashtags = Object.entries(hashtagCount)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([hashtag, count]) => ({ hashtag, count }));

      setTrendingHashtags(sortedHashtags);
    } catch (error) {
      console.error('Error fetching trending hashtags:', error);
      // Fallback to sample trending hashtags
      setTrendingHashtags([
        { hashtag: 'community', count: 15 },
        { hashtag: 'help', count: 12 },
        { hashtag: 'safety', count: 8 },
        { hashtag: 'events', count: 6 },
        { hashtag: 'local', count: 5 },
        { hashtag: 'support', count: 4 },
        { hashtag: 'neighborhood', count: 3 },
        { hashtag: 'services', count: 2 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleHashtagClick = (hashtag) => {
    if (onHashtagClick) {
      onHashtagClick(hashtag);
    }
  };

  if (loading) {
    return (
      <div className="bg-background-card rounded-xl border border-border p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={20} className="text-primary" />
          <h3 className="text-lg font-semibold text-text-primary">Trending Hashtags</h3>
        </div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background-card rounded-xl border border-border p-6">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp size={20} className="text-primary" />
        <h3 className="text-lg font-semibold text-text-primary">Trending Hashtags</h3>
      </div>
      
      {trendingHashtags.length === 0 ? (
        <p className="text-text-secondary text-sm">No trending hashtags yet. Start using hashtags in your posts!</p>
      ) : (
        <div className="space-y-3">
          {trendingHashtags.map((item, index) => (
            <div
              key={item.hashtag}
              onClick={() => handleHashtagClick(item.hashtag)}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-background cursor-pointer transition-colors duration-150 group"
            >
              <div className="flex items-center gap-2">
                <span className="text-text-secondary text-sm font-medium">
                  {index + 1}
                </span>
                <Hash size={14} className="text-primary" />
                <span className="text-text-primary font-medium group-hover:text-primary transition-colors duration-150">
                  {item.hashtag}
                </span>
              </div>
              <span className="text-text-secondary text-sm">
                {item.count} {item.count === 1 ? 'post' : 'posts'}
              </span>
            </div>
          ))}
        </div>
      )}
      
      <div className="mt-4 pt-4 border-t border-border">
        <button
          onClick={fetchTrendingHashtags}
          className="text-primary text-sm hover:underline transition-all duration-150"
        >
          Refresh trends
        </button>
      </div>
    </div>
  );
}