/**
 * Update/Delete Blog Post Controller
 */

const mongoose = require('mongoose');

exports.updateBlogPost = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { post_id } = req.params;
    const { title, content, status } = req.body;

    const BlogPost = mongoose.model('blog_post');
    const post = await BlogPost.findByIdAndUpdate(post_id, { title, content, status, updated_at: new Date() }, { new: true });

    if (!post) return res.status(404).json({ success: false, error: 'Post not found' });

    return res.json({ success: true, post });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteBlogPost = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin only' });

    const { post_id } = req.params;
    const BlogPost = mongoose.model('blog_post');
    await BlogPost.findByIdAndDelete(post_id);

    return res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
