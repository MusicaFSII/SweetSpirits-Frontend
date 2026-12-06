import React, { useState, useEffect } from 'react';
import Card from 'react-bootstrap/Card';
import { Link } from 'react-router-dom';
import './blog.css';

const url_blog = "/api/v1/blogs";

export default function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarBlogs = async () => {
      try {
        const res = await fetch(url_blog);
        if (res.ok) {
          setBlogs(await res.json());
        }
      } catch (e) {
        console.error('Error al conectar con el servidor:', e);
      } finally {
        setCargando(false);
      }
    };
    cargarBlogs();
  }, []);

  if (cargando) {
    return <div style={{ padding: '20px' }}>Cargando blogs...</div>;
  }

  return (
    <div className="container my-4 blog-contenedor">
      <div className="cartel mb-3 text-center">
        <h2 className="titulo-pagina">Blogs</h2>
      </div>

      {blogs.length === 0 ? (
        <div>Todavía no hay blogs.</div>
      ) : (
        blogs.map((blog) => (
          <Link key={blog.codigo} to={`/blogs/${blog.codigo}`} className="link-blog">
            <Card className="estructura-blogs-inicio">
              <Card.Img src={blog.imagen} className="tamano-imagen-blog" />
              <div>
                <Card.Title className="titulo-blog">{blog.titulo}</Card.Title>
              </div>
            </Card>
          </Link>
        ))
      )}
    </div>
  );
}