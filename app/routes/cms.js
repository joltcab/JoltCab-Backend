/**
 * CMS Routes
 */

const blogController = require('../controllers/cms/blogPosts');
const updateBlogController = require('../controllers/cms/updateBlogPost');
const authMiddleware = require('../middleware/auth');

module.exports = function(app) {
  app.route('/api/cms/blog-posts')
    .post(authMiddleware.isAuthenticated, blogController.createBlogPost)
    .get(blogController.listBlogPosts);

  app.route('/api/cms/blog-posts/:post_id')
    .put(authMiddleware.isAuthenticated, updateBlogController.updateBlogPost)
    .delete(authMiddleware.isAuthenticated, updateBlogController.deleteBlogPost);
  
  console.log('✅ CMS routes configured');
};
