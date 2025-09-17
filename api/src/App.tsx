import React, { useState, useEffect } from 'react';
import './App.css';

interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

interface User {
  id: number;
  name: string;
}

interface Comment {
  id: number;
  postId: number;
  name: string;
  email: string;
  body: string;
}

const App: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));

        const [postsRes, usersRes, commentsRes] = await Promise.all([
          fetch('https://jsonplaceholder.typicode.com/posts?userId=8'),
          fetch('https://jsonplaceholder.typicode.com/users'),
          fetch('https://jsonplaceholder.typicode.com/comments'),
        ]);

        if (!postsRes.ok || !usersRes.ok || !commentsRes.ok) {
          throw new Error('Erro ao carregar dados.');
        }

        const postsData = await postsRes.json();
        const usersData = await usersRes.json();
        const commentsData = await commentsRes.json();

        setPosts(postsData.slice(0, 4)); // limita a 4 posts
        setUsers(usersData);
        setComments(commentsData);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Erro desconhecido');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getUserNameById = (userId: number): string => {
    const user = users.find((u) => u.id === userId);
    return user ? user.name : 'Desconhecido';
  };

  const getCommentsByPostId = (postId: number): Comment[] => {
    return comments.filter((c) => c.postId === postId);
  };

  if (loading) return <p className="center-message">Carregando posts...</p>;
  if (error) return <p className="center-message error">{error}</p>;

  return (
    <>
      <h1 className="page-title">Blog Posts - JSONPlaceholder</h1>

      <div className="posts-grid">
        {posts.map((post) => (
          <article key={post.id} className="post">
            <img
              src={`https://picsum.photos/seed/${post.id}/400/200`}
              alt={`Imagem ilustrativa do post ${post.id}`}
              style={{ display: 'block', margin: '0 auto 1rem', borderRadius: '8px', maxWidth: '100%' }}
            />
            <h2>{post.title}</h2>
            <p className="post-meta">Autor: {getUserNameById(post.userId)}</p>
            <p>{post.body}</p>

            <section className="comments">
              <h3>Comentários</h3>
              {getCommentsByPostId(post.id).map((comment) => (
                <div key={comment.id} className="comment">
                  <p>{comment.body}</p>
                  <span className="comment-author">
                    — {comment.name} ({comment.email})
                  </span>
                </div>
              ))}
            </section>
          </article>
        ))}
      </div>
    </>
  );
};

export default App;
