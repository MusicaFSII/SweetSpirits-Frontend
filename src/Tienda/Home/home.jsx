import { useState, useEffect } from 'react'
import { BsArrowRightShort, BsArrowUpRight, BsCake2 } from "react-icons/bs"
import { Link } from 'react-router-dom'
import './home.css'

const paletaColores = ['rosa', 'lavanda', 'vainilla', 'caramelo', 'chocolate', 'cafe'];

const formatoPrecio = (precio) =>
  precio.toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  })

function Home() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);

  useEffect(() => {
    const cargarProductos = async () => {
      try{
        const res = await fetch('/api/v1/productos')
        const data = await res.json()
        setProductos(Array.isArray(data) ? data : [])

        const resCategorias = await fetch('/api/v1/categorias')
        const dataCategorias = await resCategorias.json()
        setCategorias(Array.isArray(dataCategorias) ? dataCategorias : [])

      }catch (error){
        console.error("Error al conectar al servidor", error)
      }
    }
    cargarProductos()
  }, []);

  return (
    <main className="sweet-home">

      <section className="sweet-hero">
        <div className="sweet-hero-content">
          <div className="sweet-hero-copy">
            <div className="sweet-hero-kicker">
              <span>PASTELERÍA ARTESANAL</span>
              <span>SWEET SPIRITS — CHILE</span>
            </div>

            <h1>
              DULCES
              <br />
              CON UN POCO
              <br />
              <span>DE MAGIA.</span>
            </h1>

            <p>
              Tortas, pasteles, galletas y mucho más
              para celebrar, regalar o darte un gusto.
            </p>

            <a href="#destacados" className="sweet-hero-cta">
              Ver nuestras delicias
              <BsArrowRightShort size={20} />
            </a>

            <span className="sweet-hero-bottom-label">
              TORTAS · PASTELES · DULZURA
            </span>
          </div>
        </div>

        <div className="sweet-hero-sticker">
          <BsCake2 size={27} />
          <span>
            UN SABOR
            <br />
            PARA CADA
            <br />
            SUEÑO.
          </span>
        </div>

        <div className="sweet-hero-side-label">
          SWEET SPIRITS / PATISSERIE
        </div>
      </section>


      <section className="sweet-featured" id="destacados">
        <div className="sweet-featured-heading">
          <div>
            <span className="sweet-eyebrow">
              01 / PRODUCTOS DESTACADOS
            </span>
            <h2>
              Recién horneado<span>.</span>
            </h2>
            <p>
              Nuestros favoritos de la vitrina,
              listos para endulzar tu día.
            </p>
          </div>

          <Link to="/producto" className="sweet-section-link">
            Ver catálogo
            <BsArrowUpRight size={18} />
          </Link>
        </div>

        <div className="sweet-grid">
          {productos.slice(0, 6).map((prod) => (
            <article className="sweet-card" key={prod.codigo}>
              <Link to={`/producto/${prod.codigo}`}>
                <div className="sweet-artwork">
                  <img
                    src={prod.imagenUrl}
                    alt={`Foto de ${prod.nombre}`}
                    loading="lazy"
                  />

                  <span className="sweet-tag">
                    {prod.nombreCategoria || 'PASTELERÍA'}
                  </span>
                </div>

                <div className="sweet-details">
                  <h3>{prod.nombre}</h3>
                  <p>{prod.descripcion || 'Delicia de nuestra pastelería'}</p>

                  {prod.enOferta === true && prod.porcOferta > 0 ? (
                    <div className="sweet-price-offer">
                      <span className="precio_antiguo">{formatoPrecio(prod.precio)}</span>
                      <strong>{formatoPrecio(prod.precioFinal)}</strong>
                      <span className="descuento">-{prod.porcOferta}%</span>
                    </div>
                  ) : (
                    <strong>{formatoPrecio(prod.precio)}</strong>
                  )}
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="sweet-categories">
        <div className="sweet-categories-heading">
          <span className="sweet-eyebrow">
            02 / ENCUENTRA TU ANTOJO
          </span>

          <h2>
            Hay un dulce
            <br />
            para cada momento<span>.</span>
          </h2>
        </div>

        <div className="sweet-category-grid">
          {categorias.map((cat, index) => {
            const numeroFormateado = String(index + 1).padStart(2, '0')
            const claseColor = paletaColores[index % paletaColores.length];
            return (
              <Link to={`/categorias/${cat.codigo}`} className={`sweet-category-card ${claseColor}`} key={cat.codigo}>
                <span className="sweet-category-number">
                  {numeroFormateado} / SWEET SPIRITS
                </span>

                <BsCake2 className="sweet-category-icon" />

                <div className="sweet-category-bottom">
                  <h3>{cat.nombre}</h3>
                  <BsArrowUpRight size={25} />
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </main>
  )
}

export default Home