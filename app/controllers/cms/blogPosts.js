/**
 * Blog Posts Controller
 * Portado de Base44: createBlogPost.js + listBlogPosts.js
 */

const mongoose = require('mongoose');

exports.createBlogPost = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }

    const { title, content, excerpt, featured_image, tags, status = 'draft' } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, error: 'Title and content required' });
    }

    console.log('📝 [CreateBlogPost] Creating:', title);

    const BlogPost = mongoose.model('blog_post');
    const post = await BlogPost.create({
      title,
      content,
      excerpt,
      featured_image,
      tags: tags || [],
      status,
      author: req.user.id,
      created_at: new Date()
    });

    console.log('✅ [CreateBlogPost] Created:', post._id);

    return res.json({ success: true, post });
  } catch (error) {
    console.error('❌ Create blog post error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.listBlogPosts = async (req, res) => {
  try {
    const { status = 'published', limit = 20, skip = 0 } = req.query;

    console.log('📚 [ListBlogPosts] Listing posts');

    const BlogPost = mongoose.model('blog_post');
    const query = status !== 'all' ? { status } : {};

    const posts = await BlogPost.find(query)
      .sort({ created_at: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('author', 'name email');

    const total = await BlogPost.countDocuments(query);

    return res.json({ success: true, posts, total, limit: parseInt(limit), skip: parseInt(skip) });
  } catch (error) {
    console.error('❌ List blog posts error:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
};
