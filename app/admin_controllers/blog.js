const { db } = require('../../db');
const { eq, desc, like, and, or, sql } = require('drizzle-orm');

const { blogPosts, blogCategories, blogTags, blogPostTags, admins } = require('../../db/schema.js');

function slugify(text) {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');
}

exports.listPosts = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, category, search } = req.query;
        const offset = (page - 1) * limit;

        let conditions = [];
        if (status) conditions.push(eq(blogPosts.status, status));
        if (category) conditions.push(eq(blogPosts.categoryId, parseInt(category)));
        if (search) {
            conditions.push(
                or(
                    like(blogPosts.title, `%${search}%`),
                    like(blogPosts.content, `%${search}%`)
                )
            );
        }

        const where = conditions.length > 0 ? and(...conditions) : undefined;

        const posts = await db
            .select({
                id: blogPosts.id,
                title: blogPosts.title,
                slug: blogPosts.slug,
                excerpt: blogPosts.excerpt,
                featuredImage: blogPosts.featuredImage,
                status: blogPosts.status,
                views: blogPosts.views,
                categoryId: blogPosts.categoryId,
                categoryName: blogCategories.name,
                authorId: blogPosts.authorId,
                authorName: sql`COALESCE(${admins.username}, 'Admin')`,
                publishedAt: blogPosts.publishedAt,
                createdAt: blogPosts.createdAt,
                updatedAt: blogPosts.updatedAt,
            })
            .from(blogPosts)
            .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
            .leftJoin(admins, eq(blogPosts.authorId, admins.id))
            .where(where)
            .limit(parseInt(limit))
            .offset(parseInt(offset))
            .orderBy(desc(blogPosts.createdAt));

        const [{ count }] = await db
            .select({ count: sql`count(*)::int` })
            .from(blogPosts)
            .where(where);

        res.json({
            success: true,
            posts,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        });
    } catch (error) {
        console.error('Error listing posts:', error);
        res.status(500).json({ success: false, message: 'Error loading posts' });
    }
};

exports.getPost = async (req, res) => {
    try {
        const { id } = req.params;

        const [post] = await db
            .select({
                id: blogPosts.id,
                title: blogPosts.title,
                slug: blogPosts.slug,
                content: blogPosts.content,
                excerpt: blogPosts.excerpt,
                featuredImage: blogPosts.featuredImage,
                status: blogPosts.status,
                views: blogPosts.views,
                categoryId: blogPosts.categoryId,
                categoryName: blogCategories.name,
                authorId: blogPosts.authorId,
                metaTitle: blogPosts.metaTitle,
                metaDescription: blogPosts.metaDescription,
                metaKeywords: blogPosts.metaKeywords,
                publishedAt: blogPosts.publishedAt,
                createdAt: blogPosts.createdAt,
                updatedAt: blogPosts.updatedAt,
            })
            .from(blogPosts)
            .leftJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
            .where(eq(blogPosts.id, parseInt(id)))
            .limit(1);

        if (!post) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }

        const tags = await db
            .select({
                id: blogTags.id,
                name: blogTags.name,
                slug: blogTags.slug,
            })
            .from(blogPostTags)
            .innerJoin(blogTags, eq(blogPostTags.tagId, blogTags.id))
            .where(eq(blogPostTags.postId, parseInt(id)));

        res.json({ success: true, post: { ...post, tags } });
    } catch (error) {
        console.error('Error getting post:', error);
        res.status(500).json({ success: false, message: 'Error loading post' });
    }
};

exports.createPost = async (req, res) => {
    try {
        const {
            title,
            content,
            excerpt,
            featuredImage,
            categoryId,
            status = 'draft',
            metaTitle,
            metaDescription,
            metaKeywords,
            tags = [],
        } = req.body;

        if (!title || !content) {
            return res.status(400).json({ success: false, message: 'Title and content are required' });
        }

        const slug = req.body.slug || slugify(title);
        const authorId = req.session?.admin?.id || 1;

        const [newPost] = await db
            .insert(blogPosts)
            .values({
                title,
                slug,
                content,
                excerpt: excerpt || content.substring(0, 200) + '...',
                featuredImage: featuredImage || '',
                categoryId: categoryId ? parseInt(categoryId) : null,
                authorId,
                status,
                metaTitle: metaTitle || title,
                metaDescription: metaDescription || excerpt || '',
                metaKeywords: metaKeywords || '',
                publishedAt: status === 'published' ? new Date() : null,
            })
            .returning();

        if (tags && tags.length > 0) {
            for (const tagName of tags) {
                const tagSlug = slugify(tagName);
                
                let [tag] = await db
                    .select()
                    .from(blogTags)
                    .where(eq(blogTags.slug, tagSlug))
                    .limit(1);

                if (!tag) {
                    [tag] = await db
                        .insert(blogTags)
                        .values({ name: tagName, slug: tagSlug })
                        .returning();
                }

                await db
                    .insert(blogPostTags)
                    .values({ postId: newPost.id, tagId: tag.id });
            }
        }

        res.json({ success: true, message: 'Post created successfully', post: newPost });
    } catch (error) {
        console.error('Error creating post:', error);
        res.status(500).json({ success: false, message: 'Error creating post' });
    }
};

exports.updatePost = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            title,
            content,
            excerpt,
            featuredImage,
            categoryId,
            status,
            metaTitle,
            metaDescription,
            metaKeywords,
            tags = [],
        } = req.body;

        const updateData = {
            updatedAt: new Date(),
        };

        if (title) {
            updateData.title = title;
            updateData.slug = slugify(title);
        }
        if (content) updateData.content = content;
        if (excerpt !== undefined) updateData.excerpt = excerpt;
        if (featuredImage !== undefined) updateData.featuredImage = featuredImage;
        if (categoryId !== undefined) updateData.categoryId = categoryId ? parseInt(categoryId) : null;
        if (status) {
            updateData.status = status;
            if (status === 'published' && !blogPosts.publishedAt) {
                updateData.publishedAt = new Date();
            }
        }
        if (metaTitle !== undefined) updateData.metaTitle = metaTitle;
        if (metaDescription !== undefined) updateData.metaDescription = metaDescription;
        if (metaKeywords !== undefined) updateData.metaKeywords = metaKeywords;

        const [updatedPost] = await db
            .update(blogPosts)
            .set(updateData)
            .where(eq(blogPosts.id, parseInt(id)))
            .returning();

        if (!updatedPost) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }

        await db.delete(blogPostTags).where(eq(blogPostTags.postId, parseInt(id)));

        if (tags && tags.length > 0) {
            for (const tagName of tags) {
                const tagSlug = slugify(tagName);
                
                let [tag] = await db
                    .select()
                    .from(blogTags)
                    .where(eq(blogTags.slug, tagSlug))
                    .limit(1);

                if (!tag) {
                    [tag] = await db
                        .insert(blogTags)
                        .values({ name: tagName, slug: tagSlug })
                        .returning();
                }

                await db
                    .insert(blogPostTags)
                    .values({ postId: parseInt(id), tagId: tag.id });
            }
        }

        res.json({ success: true, message: 'Post updated successfully', post: updatedPost });
    } catch (error) {
        console.error('Error updating post:', error);
        res.status(500).json({ success: false, message: 'Error updating post' });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const { id } = req.params;

        await db.delete(blogPostTags).where(eq(blogPostTags.postId, parseInt(id)));

        const [deletedPost] = await db
            .delete(blogPosts)
            .where(eq(blogPosts.id, parseInt(id)))
            .returning();

        if (!deletedPost) {
            return res.status(404).json({ success: false, message: 'Post not found' });
        }

        res.json({ success: true, message: 'Post deleted successfully' });
    } catch (error) {
        console.error('Error deleting post:', error);
        res.status(500).json({ success: false, message: 'Error deleting post' });
    }
};

exports.listCategories = async (req, res) => {
    try {
        const categories = await db
            .select()
            .from(blogCategories)
            .where(eq(blogCategories.isActive, true))
            .orderBy(blogCategories.name);

        res.json({ success: true, categories });
    } catch (error) {
        console.error('Error listing categories:', error);
        res.status(500).json({ success: false, message: 'Error loading categories' });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: 'Category name is required' });
        }

        const slug = slugify(name);

        const [newCategory] = await db
            .insert(blogCategories)
            .values({
                name,
                slug,
                description: description || '',
                isActive: true,
            })
            .returning();

        res.json({ success: true, message: 'Category created successfully', category: newCategory });
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).json({ success: false, message: 'Error creating category' });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, isActive } = req.body;

        const updateData = { updatedAt: new Date() };
        if (name) {
            updateData.name = name;
            updateData.slug = slugify(name);
        }
        if (description !== undefined) updateData.description = description;
        if (isActive !== undefined) updateData.isActive = isActive;

        const [updatedCategory] = await db
            .update(blogCategories)
            .set(updateData)
            .where(eq(blogCategories.id, parseInt(id)))
            .returning();

        if (!updatedCategory) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        res.json({ success: true, message: 'Category updated successfully', category: updatedCategory });
    } catch (error) {
        console.error('Error updating category:', error);
        res.status(500).json({ success: false, message: 'Error updating category' });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const [deletedCategory] = await db
            .delete(blogCategories)
            .where(eq(blogCategories.id, parseInt(id)))
            .returning();

        if (!deletedCategory) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        res.json({ success: true, message: 'Category deleted successfully' });
    } catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).json({ success: false, message: 'Error deleting category' });
    }
};
