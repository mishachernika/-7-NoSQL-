// --- Генерація користувачів ---
function generateUsers(count) {
  const roles = ["admin", "author", "reader"];
  const users = [];

  for (let i = 0; i < count; i++) {
    users.push({
      username: `user${i + 1}`,
      email: `user${i + 1}@blog.com`,
      password_hash: "$2a$10$example_hash_for_testing_purposes_only",
      role: roles[Math.floor(Math.random() * roles.length)],
      profile: {
        full_name: `Користувач ${i + 1}`,
        bio: `Біографія користувача ${i + 1}`,
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`,
        website: i % 3 === 0 ? `https://user${i + 1}.com` : null
      },
      statistics: { posts_count: 0, comments_count: 0 },
      created_at: new Date(Date.now() - Math.random() * 365*24*60*60*1000),
      last_login: new Date(Date.now() - Math.random() * 30*24*60*60*1000),
      status: "active"
    });
  }

  return users;
}

const users = generateUsers(20);
db.users.insertMany(users);

// --- Отримуємо авторів ---
const authors = [];
db.users.find({ role: "author" }).forEach(doc => authors.push(doc));

// --- Генерація категорій ---
const categories = [
  { name: "Веброзробка", slug: "web-development", description: "Статті про веброзробку" },
  { name: "Мобільні додатки", slug: "mobile-apps", description: "Розробка мобільних додатків" },
  { name: "Бази даних", slug: "databases", description: "NoSQL та SQL бази даних" },
  { name: "DevOps", slug: "devops", description: "Автоматизація та CI/CD" },
  { name: "Штучний інтелект", slug: "ai", description: "ML та AI технології" },
  { name: "Хмарні технології", slug: "cloud", description: "AWS, Azure, Google Cloud" },
  { name: "Безпека", slug: "security", description: "Кібербезпека та захист даних" },
  { name: "UX/UI", slug: "ux-ui", description: "Дизайн інтерфейсів" },
  { name: "Архітектура ПЗ", slug: "architecture", description: "Patterns та Best Practices" },
  { name: "Тестування", slug: "testing", description: "Методології тестування" }
];

categories.forEach(cat => { 
  cat.created_at = new Date(); 
  cat.statistics = { posts_count: 0 }; 
});

db.categories.insertMany(categories);

// --- Отримуємо категорії ---
const categoryDocs = [];
db.categories.find().forEach(doc => categoryDocs.push(doc));

// --- Генерація постів ---
function generatePosts(count, authors, categories) {
  const tags = ["javascript","python","mongodb","react","nodejs","docker","kubernetes","aws","typescript","vue"];
  const posts = [];

  for (let i = 0; i < count; i++) {
    const author = authors[Math.floor(Math.random() * authors.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const postTags = [];
    const tagsCount = Math.floor(Math.random() * 3) + 1;

    for (let j = 0; j < tagsCount; j++) {
      const tag = tags[Math.floor(Math.random() * tags.length)];
      if (!postTags.includes(tag)) postTags.push(tag);
    }

    const createdDate = new Date(Date.now() - Math.random() * 180*24*60*60*1000);

    posts.push({
      title: `Стаття ${i + 1}: Цікава тема про програмування`,
      slug: `article-${i + 1}-programming-topic`,
      content: `Це детальний контент статті номер ${i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit.`,
      excerpt: `Короткий опис статті ${i + 1}`,
      author: { user_id: author._id, username: author.username, avatar_url: author.profile.avatar_url },
      category: { category_id: category._id, name: category.name },
      tags: postTags,
      featured_image: `https://picsum.photos/800/400?random=${i}`,
      status: "published",
      comments: [],
      statistics: { views: Math.floor(Math.random() * 1000), likes: Math.floor(Math.random() * 100), comments_count: 0 },
      created_at: createdDate,
      updated_at: createdDate,
      published_at: createdDate
    });

    // --- Оновлюємо статистику авторів та категорій ---
    db.users.updateOne(
      { _id: author._id },
      { $inc: { "statistics.posts_count": 1 } }
    );
    db.categories.updateOne(
      { _id: category._id },
      { $inc: { "statistics.posts_count": 1 } }
    );
  }

  return posts;
}

const posts = generatePosts(50, authors, categoryDocs);
db.posts.insertMany(posts);

// --- Генерація коментарів ---
const allPosts = [];
db.posts.find().forEach(doc => allPosts.push(doc));
const allUsers = [];
db.users.find().forEach(doc => allUsers.push(doc));

// Мінімум 200 коментарів
const targetComments = 200;
let totalComments = 0;

allPosts.forEach(post => {
  let commentsCount = Math.ceil(targetComments / allPosts.length); // ~4 на пост
  totalComments += commentsCount;
  const comments = [];

  for (let i = 0; i < commentsCount; i++) {
    const commentAuthor = allUsers[Math.floor(Math.random() * allUsers.length)];
    comments.push({
      comment_id: new ObjectId(),
      author: { user_id: commentAuthor._id, username: commentAuthor.username },
      text: `Це коментар ${i + 1} до статті.`,
      created_at: new Date(post.created_at.getTime() + Math.random() * 30*24*60*60*1000),
      status: "approved",
      likes: Math.floor(Math.random() * 20)
    });

    // --- Оновлюємо статистику коментарів користувача ---
    db.users.updateOne(
      { _id: commentAuthor._id },
      { $inc: { "statistics.comments_count": 1 } }
    );
  }

  db.posts.updateOne(
    { _id: post._id },
    { $set: { comments: comments }, $inc: { "statistics.comments_count": comments.length } }
  );
});

print(`=== Дані успішно згенеровані (${allPosts.length} постів, ${totalComments} коментарів) ===`);
