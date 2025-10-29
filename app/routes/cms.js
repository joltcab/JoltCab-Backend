/**
 * CMS Routes
 */

const blogController = require('../controllers/cms/blogPosts');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  app.route('/api/cms/blog-posts')
    .post(authMiddleware.isAuthenticated, blogController.createBlogPost)
    .get(blogController.listBlogPosts);
  
  console.log('✅ CMS routes configured');
};
