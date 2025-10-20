const blog = require('../admin_controllers/blog');

module.exports = function (app) {
    app.route('/admin/blog').get((req, res) => {
        res.render('blog_management', {
            constant_json: req.app.locals.constant_json || { app_name: 'JoltCab' },
            setting_data: req.app.locals.setting_data || {}
        });
    });

    app.route('/admin/blog/posts').get(blog.listPosts);
    app.route('/admin/blog/posts/:id').get(blog.getPost);
    app.route('/admin/blog/posts').post(blog.createPost);
    app.route('/admin/blog/posts/:id').put(blog.updatePost);
    app.route('/admin/blog/posts/:id').delete(blog.deletePost);
    
    app.route('/admin/blog/categories').get(blog.listCategories);
    app.route('/admin/blog/categories').post(blog.createCategory);
    app.route('/admin/blog/categories/:id').put(blog.updateCategory);
    app.route('/admin/blog/categories/:id').delete(blog.deleteCategory);
};
