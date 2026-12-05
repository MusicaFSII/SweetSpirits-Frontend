import { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';
import { CarritoContext } from '../Carrito/Carrito';
import '../Productos/productos.css';

const url = '/api/v1/productos/ofertas';

const formatoPrecio = (precio) => `$${Number(precio ?? 0).toLocaleString('es-CL')}`;

export default function Ofertas() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(null);

  const { agregarProducto } = useContext(CarritoContext);
  const navigate = useNavigate();

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const res = await fetch(url);
        const data = await res.json();

        setProductos(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error al conectar con el servidor:', error);
      } finally {
        setCargando(false);
      }
    };

    cargarProductos();
  }, []);

  const agregarClick = (e, prod) => {
    e.preventDefault();
    e.stopPropagation();

    if (!prod.stock || prod.stock <= 0) {
      setModal({ tipo: 'sin-stock', producto: prod });
      return;
    }

    agregarProducto({
      id: prod.codigo,
      nombre: prod.nombre,
      precio: prod.precioFinal,
      imagen: prod.imagenUrl,
      stock: prod.stock
    });
    setModal({ tipo: 'agregado', producto: prod });
  };

  const cerrarModal = () => setModal(null);

  if (cargando) {
    return <div className="text-center p-5">Cargando catálogo...</div>;
  }

  return (
    <div className="container my-4 catalogo">
      <div className="cartel mb-4 text-center">
        <h2>Ofertas</h2>
      </div>

      <div className="row">
        {productos.map((prod) => (
          <div key={prod.codigo} className="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
            <div className="card h-100 text-center p-3 shadow-sm">
              <Link to={`/producto/${prod.codigo}`} className="card-link text-decoration-none">
                <div
                  className="img-box mb-2 d-flex align-items-center justify-content-center"
                  style={{ height: '180px' }}
                >
                  <img
                    src={prod.imagenUrl}
                    className="img-fluid"
                    alt={prod.nombre}
                    style={{ maxHeight: '100%', objectFit: 'contain' }}
                  />
                </div>
                <div className="card-body d-flex flex-column justify-content-between p-2">
                  <h6 className="card-title">{prod.nombre}</h6>
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <span className="stock">Stock: {prod.stock}</span>

                    <div>
                      {prod.enOferta === true && prod.porcOferta > 0 ? (
                        <>
                          <span className="precio-antiguo">{formatoPrecio(prod.precio)}</span>
                          <span className="precio-oferta">{formatoPrecio(prod.precioFinal)}</span>
                        </>
                      ) : (
                        <span className="precio">{formatoPrecio(prod.precio)}</span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>

              <button
                type="button"
                className="btn btn-agregar-catalogo mt-auto"
                onClick={(e) => agregarClick(e, prod)}
              >
                Agregar al carrito
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: producto agregado / sin stock */}
      <Modal show={!!modal} onHide={cerrarModal} centered dialogClassName="modal-producto">
        {modal?.tipo === 'sin-stock' ? (
          <>
            <Modal.Header closeButton>
              <Modal.Title>Sin stock</Modal.Title>
            </Modal.Header>
            <Modal.Body className="d-flex align-items-center gap-3">
              <img
                src={modal.producto.imagenUrl}
                alt={modal.producto.nombre}
                style={{ width: '70px', height: '70px', objectFit: 'contain' }}
              />
              <div>
                <p className="fw-semibold mb-1">{modal.producto.nombre}</p>
                <p className="mb-0">Este producto no tiene stock disponible.</p>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="link" className="btn-ir" onClick={cerrarModal}>
                Entendido
              </Button>
            </Modal.Footer>
          </>
        ) : modal?.tipo === 'agregado' ? (
          <>
            <Modal.Header closeButton>
              <Modal.Title>¡Producto añadido!</Modal.Title>
            </Modal.Header>
            <Modal.Body className="d-flex align-items-center gap-3">
              <img
                src={modal.producto.imagenUrl}
                alt={modal.producto.nombre}
                style={{ width: '70px', height: '70px', objectFit: 'contain' }}
              />
              <div>
                <p className="fw-semibold mb-1">{modal.producto.nombre}</p>
                <p className="mb-0">{formatoPrecio(modal.producto.precioFinal)}</p>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="link" className="btn-seguir" onClick={cerrarModal}>
                Seguir comprando
              </Button>
              <Button variant="link" className="btn-ir" onClick={() => navigate('/carrito')}>
                Ir al carrito
              </Button>
            </Modal.Footer>
          </>
        ) : null}
      </Modal>
    </div>
  );
}