const { db } = require('../../db');
const { eq, desc, like, and, or, sql } = require('drizzle-orm');

const schema = require('../../db/schema.js');
const { blogPosts, blogCategories, blogTags, blogPostTags, admins } = schema;

exports.listPosts = async (req, res) => {
    try {
        console.log('Blog schema loaded:', { 
            hasBlogPosts: !!blogPosts, 
            hasBlogCategories: !!blogCategories,
            schemaKeys: Object.keys(schema)
        });
        
        if (!blogPosts) {
            return res.status(500).send('Blog tables not loaded. Schema keys: ' + Object.keys(schema).join(', '));
        }
        
        const { page = 1, limit = 12, category, tag, search } = req.query;
        const offset = (page - 1) * limit;

        let conditions = [eq(blogPosts.status, 'published')];
        
        if (category) conditions.push(eq(blogPosts.categoryId, parseInt(category)));
        if (search) {
            conditions.push(
                or(
                    like(blogPosts.title, `%${search}%`),
                    like(blogPosts.excerpt, `%${search}%`)
                )
            );
        }

        let query = db
            .select({
                id: blogPosts.id,
                title: blogPosts.title,
                slug: blogPosts.slug,
                excerpt: blogPosts.excerpt,
                featuredImage: blogPosts.featuredImage,
                views: blogPosts.views,
                categoryId: blogPosts.categoryId,
                categoryName: blogCategories.name,
                categorySlug: blogCategories.slug,
                authorName: sql`COALESCE(${admins.username}, 'Admin')`,
                publishedAt: blogPosts.publishedAt,
            })
            .from(blogPosts)
            .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
            .leftJoin(admins, eq(blogPosts.authorId, admins.id))
            .where(and(...conditions))
            .limit(parseInt(limit))
            .offset(parseInt(offset))
            .orderBy(desc(blogPosts.publishedAt));

        if (tag) {
            query = db
                .select({
                    id: blogPosts.id,
                    title: blogPosts.title,
                    slug: blogPosts.slug,
                    excerpt: blogPosts.excerpt,
                    featuredImage: blogPosts.featuredImage,
                    views: blogPosts.views,
                    categoryId: blogPosts.categoryId,
                    categoryName: blogCategories.name,
                    categorySlug: blogCategories.slug,
                    authorName: sql`COALESCE(${admins.username}, 'Admin')`,
                    publishedAt: blogPosts.publishedAt,
                })
                .from(blogPosts)
                .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
                .leftJoin(admins, eq(blogPosts.authorId, admins.id))
                .innerJoin(blogPostTags, eq(blogPosts.id, blogPostTags.postId))
                .innerJoin(blogTags, and(
                    eq(blogPostTags.tagId, blogTags.id),
                    eq(blogTags.slug, tag)
                ))
                .where(and(...conditions))
                .limit(parseInt(limit))
                .offset(parseInt(offset))
                .orderBy(desc(blogPosts.publishedAt));
        }

        const posts = await query;

        const [{ count }] = await db
            .select({ count: sql`count(*)::int` })
            .from(blogPosts)
            .where(and(...conditions));

        const categories = await db
            .select()
            .from(blogCategories)
            .where(eq(blogCategories.isActive, true))
            .orderBy(blogCategories.name);

        const recentPosts = await db
            .select({
                id: blogPosts.id,
                title: blogPosts.title,
                slug: blogPosts.slug,
                featuredImage: blogPosts.featuredImage,
                publishedAt: blogPosts.publishedAt,
            })
            .from(blogPosts)
            .where(eq(blogPosts.status, 'published'))
            .orderBy(desc(blogPosts.publishedAt))
            .limit(5);

        res.render('new_design_user/blog/index', {
            posts,
            categories,
            recentPosts,
            currentCategory: category || '',
            currentTag: tag || '',
            searchQuery: search || '',
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: count,
                totalPages: Math.ceil(count / limit),
            },
            constant_json: constant_json,
            setting_data: setting_detail,
        });
    } catch (error) {
        console.error('Error listing blog posts:', error);
        res.status(500).send('Error loading blog posts');
    }
};

exports.viewPost = async (req, res) => {
    try {
        const { slug } = req.params;

        const [post] = await db
            .select({
                id: blogPosts.id,
                title: blogPosts.title,
                slug: blogPosts.slug,
                content: blogPosts.content,
                excerpt: blogPosts.excerpt,
                featuredImage: blogPosts.featuredImage,
                views: blogPosts.views,
                categoryId: blogPosts.categoryId,
                categoryName: blogCategories.name,
                categorySlug: blogCategories.slug,
                authorName: sql`COALESCE(${admins.username}, 'Admin')`,
                metaTitle: blogPosts.metaTitle,
                metaDescription: blogPosts.metaDescription,
                metaKeywords: blogPosts.metaKeywords,
                publishedAt: blogPosts.publishedAt,
            })
            .from(blogPosts)
            .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
            .leftJoin(admins, eq(blogPosts.authorId, admins.id))
            .where(and(
                eq(blogPosts.slug, slug),
                eq(blogPosts.status, 'published')
            ))
            .limit(1);

        if (!post) {
            return res.status(404).render('new_design_user/404', {
                constant_json: constant_json,
                setting_data: setting_detail,
            });
        }

        await db
            .update(blogPosts)
            .set({ views: sql`${blogPosts.views} + 1` })
            .where(eq(blogPosts.id, post.id));

        const tags = await db
            .select({
                id: blogTags.id,
                name: blogTags.name,
                slug: blogTags.slug,
            })
            .from(blogPostTags)
            .innerJoin(blogTags, eq(blogPostTags.tagId, blogTags.id))
            .where(eq(blogPostTags.postId, post.id));

        const relatedPosts = await db
            .select({
                id: blogPosts.id,
                title: blogPosts.title,
                slug: blogPosts.slug,
                excerpt: blogPosts.excerpt,
                featuredImage: blogPosts.featuredImage,
                publishedAt: blogPosts.publishedAt,
            })
            .from(blogPosts)
            .where(and(
                eq(blogPosts.status, 'published'),
                eq(blogPosts.categoryId, post.categoryId),
                sql`${blogPosts.id} != ${post.id}`
            ))
            .orderBy(desc(blogPosts.publishedAt))
            .limit(3);

        res.render('new_design_user/blog/post', {
            post: { ...post, tags },
            relatedPosts,
            constant_json: constant_json,
            setting_data: setting_detail,
        });
    } catch (error) {
        console.error('Error viewing blog post:', error);
        res.status(500).send('Error loading blog post');
    }
};

exports.viewCategory = async (req, res) => {
    try {
        const { slug } = req.params;

        const [category] = await db
            .select()
            .from(blogCategories)
            .where(and(
                eq(blogCategories.slug, slug),
                eq(blogCategories.isActive, true)
            ))
            .limit(1);

        if (!category) {
            return res.status(404).render('new_design_user/404', {
                constant_json: constant_json,
                setting_data: setting_detail,
            });
        }

        return res.redirect(`/news?category=${category.id}`);
    } catch (error) {
        console.error('Error viewing category:', error);
        res.status(500).send('Error loading category');
    }
};
