const blog = require('../user_controllers/blog');

module.exports = function (app) {
    app.route('/news').get(blog.listPosts);
    app.route('/news/:slug').get(blog.viewPost);
    app.route('/news/category/:slug').get(blog.viewCategory);
};
