import { useEffect, useState, useContext, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CarritoContext } from '../Carrito/Carrito';
import Tabs from 'react-bootstrap/Tabs';
import Tab from 'react-bootstrap/Tab';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import './productos.css';
import Estrellas from './Estrellas';

const url = '/api/v1/productos';

function EstrellasInput({ valor, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="estrellas-input" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          className={n <= (hover || valor) ? 'activa' : ''}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          aria-label={`${n} estrella${n > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function DetalleProductos() {
  const { codigo } = useParams();
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [mostrarModal, setMostrarModal] = useState(false);
  const [pestana, setPestana] = useState('descripcion');
  const [resenas, setResenas] = useState([]);
  const [formRes, setFormRes] = useState({ nombre: '', calificacion: 0, comentario: '' });
  const [enviando, setEnviando] = useState(false);
  const [msgRes, setMsgRes] = useState(null);

  const { agregarProducto } = useContext(CarritoContext);

  const cargarResenas = async () => {
    try {
      const res = await fetch(`${url}/${codigo}/resenas`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setResenas(Array.isArray(data) ? data : []);
    } catch {
      setResenas([]);
    }
  };

  useEffect(() => {
    setCargando(true);
    setError(null);
    setPestana('descripcion');

    fetch(`${url}/${codigo}`)
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error('No se pudo encontrar el producto');
        return respuesta.json();
      })
      .then((data) => {
        setProducto(data);
        setCargando(false);
      })
      .catch((err) => {
        setError(err.message);
        setCargando(false);
      });
    cargarResenas();
  }, [codigo]);

  const stats = useMemo(() => {
    const total = resenas.length;
    const suma = resenas.reduce((acc, r) => acc + Number(r.calificacion || 0), 0);
    const promedio = total ? suma / total : 0;
    const distribucion = [5, 4, 3, 2, 1].map((n) => ({
      estrellas: n,
      cantidad: resenas.filter((r) => Number(r.calificacion) === n).length
    }));
    return { total, promedio, distribucion };
  }, [resenas]);

  const irAOpiniones = (e) => {
    e.preventDefault();
    setPestana('opiniones');
    document.getElementById('opiniones')?.scrollIntoView({ behavior: 'smooth' });
  };

  const enviarResena = async (e) => {
    e.preventDefault();
    setMsgRes(null);

    if (formRes.calificacion < 1) {
      setMsgRes({ ok: false, texto: 'Selecciona una calificación de 1 a 5 estrellas.' });
      return;
    }

    setEnviando(true);
    try {
      const res = await fetch(`${url}/${codigo}/resenas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formRes.nombre.trim(),
          calificacion: formRes.calificacion,
          comentario: formRes.comentario.trim()
        })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'No se pudo guardar tu opinión');
      }
      setFormRes({ nombre: '', calificacion: 0, comentario: '' });
      setMsgRes({ ok: true, texto: '¡Gracias por tu opinión!' });
      await cargarResenas();
    } catch (err) {
      setMsgRes({ ok: false, texto: err.message });
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) return <div className="text-center p-5">Cargando producto...</div>;
  if (error || !producto) return <div className="text-center p-5">{error || 'Producto no encontrado.'}</div>;

  const imagen = producto.imagenUrl;
  const enOferta = producto.enOferta === true && producto.porcOferta > 0;
  const precioNeto = producto.precioFinal - producto.precioIva;

  const formatearPrecio = (valor) => (valor ? new Intl.NumberFormat('es-CL').format(valor) : '0');
  const formatearFecha = (f) => (f ? new Date(f).toLocaleDateString('es-CL') : '');

  const agregarClick = () => {
    agregarProducto({
      id: producto.codigo,
      nombre: producto.nombre,
      precio: producto.precioFinal,
      imagen: imagen,
      stock: producto.stock
    });
    setMostrarModal(true);
  };

  return (
    <main className="container detalle">
      <div className="container-presentacion">
        <div className="card-productos">
          {enOferta && <span className="badge etiqueta-oferta">-{producto.porcOferta}%</span>}
          <h1>{producto.nombre}</h1>
          <img src={imagen} className="card-productos-img" alt={producto.nombre || 'producto-detalle'} />
        </div>

        <div className="card-precios-detalles">
          <a href="#opiniones" className="resumen-estrellas" onClick={irAOpiniones}>
            <Estrellas valor={stats.promedio} />
            <span>
              {stats.total > 0
                ? `${stats.promedio.toFixed(1)} de 5 · ${stats.total} opinión${stats.total > 1 ? 'es' : ''}`
                : 'Sin opiniones aún'}
            </span>
          </a>

          {enOferta && (
            <div>
              <span>Precio normal: ${formatearPrecio(producto.precio)}</span>
            </div>
          )}
          <p>
            Precio neto: $<span id="precioProducto">{formatearPrecio(precioNeto)}</span>
          </p>
          <p>
            IVA (19%): $<span id="precioIVA">{formatearPrecio(producto.precioIva)}</span>
          </p>
          <p className="precio-total">
            Precio TOTAL: $<span id="precioTotal">{formatearPrecio(producto.precioFinal)}</span>
          </p>

          <button type="button" className="btn btn-info btn-carrito button-agregar" onClick={agregarClick}>
            Agregar al carrito
          </button>
        </div>
      </div>

      <section className="info-producto" id="opiniones">
        <Tabs
          activeKey={pestana}
          onSelect={(k) => setPestana(k || 'descripcion')}
          className="tabs-producto"
          fill
        >
          <Tab eventKey="descripcion" title="Descripción">
            <div className="descripcion-card">
              <h2>Sobre este producto</h2>
              <p>{producto.descripcion}</p>
            </div>
          </Tab>

          <Tab eventKey="opiniones" title={`Opiniones (${stats.total})`}>
            <div className="opiniones-wrap">
              <div className="opiniones-resumen">
                <div className="promedio-grande">
                  <span className="numero">{stats.total ? stats.promedio.toFixed(1) : '–'}</span>
                  <span className="sobre">de 5</span>
                  <Estrellas valor={stats.promedio} className="grande" />
                  <small>
                    {stats.total} opinión{stats.total !== 1 ? 'es' : ''}
                  </small>
                </div>

                <div className="distribucion">
                  {stats.distribucion.map((d) => (
                    <div className="fila-dist" key={d.estrellas}>
                      <span>{d.estrellas} ★</span>
                      <div className="barra">
                        <div
                          className="barra-llena"
                          style={{ width: stats.total ? `${(d.cantidad / stats.total) * 100}%` : '0%' }}
                        />
                      </div>
                      <span className="cant">{d.cantidad}</span>
                    </div>
                  ))}
                </div>
              </div>

              <form className="form-opinion" onSubmit={enviarResena}>
                <h3>Deja tu opinión</h3>

                <label>Tu calificación</label>
                <EstrellasInput
                  valor={formRes.calificacion}
                  onChange={(n) => setFormRes({ ...formRes, calificacion: n })}
                />

                <label htmlFor="res-nombre">Nombre</label>
                <input
                  id="res-nombre"
                  type="text"
                  maxLength={60}
                  value={formRes.nombre}
                  onChange={(e) => setFormRes({ ...formRes, nombre: e.target.value })}
                  required
                />

                <label htmlFor="res-comentario">Comentario</label>
                <textarea
                  id="res-comentario"
                  rows="3"
                  maxLength={1000}
                  value={formRes.comentario}
                  onChange={(e) => setFormRes({ ...formRes, comentario: e.target.value })}
                  required
                />

                {msgRes && (
                  <p className={msgRes.ok ? 'msg-ok' : 'msg-error'} role="status">
                    {msgRes.texto}
                  </p>
                )}

                <button type="submit" className="btn btn-enviar-opinion" disabled={enviando}>
                  {enviando ? 'Enviando...' : 'Publicar opinión'}
                </button>
              </form>

              <div className="lista-opiniones">
                {resenas.length === 0 ? (
                  <p className="text-center">Sé el primero en opinar sobre este producto.</p>
                ) : (
                  resenas.map((r) => (
                    <article className="opinion" key={r.id}>
                      <header>
                        <strong>{r.nombre}</strong>
                        <Estrellas valor={Number(r.calificacion)} />
                        <small>{formatearFecha(r.fecha)}</small>
                      </header>
                      <p>{r.comentario}</p>
                    </article>
                  ))
                )}
              </div>
            </div>
          </Tab>
        </Tabs>
      </section>

      <Modal show={mostrarModal} onHide={() => setMostrarModal(false)} centered dialogClassName="modal-producto">
        <Modal.Header closeButton>
          <Modal.Title>¡Producto añadido!</Modal.Title>
        </Modal.Header>
        <Modal.Body className="d-flex align-items-center gap-3">
          <img
            src={imagen}
            alt={producto.nombre}
            style={{ width: '70px', height: '70px', objectFit: 'contain' }}
          />
          <div>
            <p className="fw-semibold mb-1">{producto.nombre}</p>
            <p className="mb-0">${formatearPrecio(producto.precioFinal)}</p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="link" className="btn-seguir" onClick={() => { setMostrarModal(false); navigate('/producto'); }}>
            Seguir comprando
          </Button>
          <Button variant="link" className="btn-ir" onClick={() => navigate('/carrito')}>
            Ir al carrito
          </Button>
        </Modal.Footer>
      </Modal>
    </main>
  );
}