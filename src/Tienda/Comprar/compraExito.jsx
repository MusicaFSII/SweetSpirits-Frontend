import { BsChevronLeft, BsCheckCircle } from "react-icons/bs";
import { Link, useSearchParams, Navigate } from "react-router-dom";
import Button from 'react-bootstrap/Button';
import Table from 'react-bootstrap/Table';
import Card from 'react-bootstrap/Card';
import { useState, useEffect, useRef, useContext } from "react";
import { CarritoContext } from "../Carrito/Carrito";
import html2pdf from 'html2pdf.js';
import './boleta.css';

function CompraExito() {
  const [searchParams] = useSearchParams();
  const compraId = searchParams.get('compraId');
  const { limpiarCarrito } = useContext(CarritoContext);
  const [compra, setCompra] = useState(null);
  const [noPagada, setNoPagada] = useState(false);
  const boleta = useRef(null);

  useEffect(() => {
    if (!compraId) return;

    const cargarCompra = async () => {
      try {
        let token = '';
        try {
          const u = JSON.parse(localStorage.getItem('usuario'));
          token = u?.token || localStorage.getItem('token') || '';
        } catch (err) {
          console.error("Error al leer el token", err);
        }

        const response = await fetch(`/api/v1/compras/${compraId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
          if (data.estado === 'PAGADA') {
            setCompra(data);
            limpiarCarrito(); 
          } else {
            setNoPagada(true);
          }
        }
      } catch (error) {
        console.error("Error al obtener los detalles de la compra:", error);
      }
    };

    cargarCompra();
  }, [compraId]);

  const descargarPDF = () => {
    const elemento = boleta.current;
    const opciones = {
      margin: 10,
      filename: `boleta_compra_${compraId}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };
    html2pdf().set(opciones).from(elemento).save();
  };

  if (!compraId) {
    return <Navigate to="/home" replace />;
  }

  if (noPagada) {
    return <Navigate to={`/compraFallo?compraId=${compraId}`} replace />;
  }

  return (
    <main className="container-fluid my-4 pagina_boleta">
      <div className="wireframe-box p-4 mb-5">
        <Button as={Link} to="/home" className="boton_inicio">
          <BsChevronLeft className='me-1'/>Volver al Inicio
        </Button>

        <div ref={boleta} className="p-3 bg-white boleta-exportable">
          <h1 className="mt-4 text-success">
            <BsCheckCircle className="me-2" color="#31cc12" />
            ¡Compra realizada con exito! nro #{compraId}
          </h1>

          {compra && (
            <>
              <p className="text-muted">
                Fecha: {new Date(compra.fecha).toLocaleString('es-CL')}
              </p>

              <Card className="mt-4 mb-4">
                <Card.Header as="h5">Informacion del Cliente</Card.Header>
                <Card.Body>
                  <p><strong>Nombre</strong> {compra.nombre} {compra.apellido}</p>
                  <p><strong>Correo Electronico:</strong> {compra.correo}</p>
                  <p className="mb-0"><strong>Telefono de contacto:</strong> {compra.telefono}</p>
                </Card.Body>
              </Card>

              <Card className="mb-4">
                <Card.Header as="h5">Dirección de Envio</Card.Header>
                <Card.Body>
                  <p><strong>Calle:</strong> {compra.calle} {compra.depo ? `, Dpto/Casa: ${compra.depo}` : ''}</p>
                  <p><strong>Comuna / Region:</strong> {compra.comuna}, <span className="text-capitalize">{compra.region}</span></p>
                  {compra.indicacion && (
                    <p className="mb-0"><strong>Indicaciones de entrega:</strong> {compra.indicacion}</p>
                  )}
                </Card.Body>
              </Card>

              <h4 className="mb-3">Detalle del Pedido</h4>
              <div>
                <Table striped bordered hover>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Precio</th>
                      <th>Cantidad</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compra.detalles && compra.detalles.map((item, index) => (
                      <tr key={index}>
                        <td>{item.producto.nombre}</td>
                        <td>${item.producto.precio.toLocaleString('es-CL')}</td>
                        <td>{item.cantidad}</td>
                        <td>${(item.producto.precio * item.cantidad).toLocaleString('es-CL')}</td>
                      </tr>
                    ))}
                    <tr>
                      <th colSpan={4} className="text-end pe-4 fs-5">
                        Total pagado: ${compra.total.toLocaleString('es-CL')}
                      </th>
                    </tr>
                  </tbody>
                </Table>
              </div>
            </>
          )}
        </div>

        <div className="container mt-4 text-center">
          <Button className="boton_pdf mb-4" onClick={descargarPDF}>
            Descargar Boleta en PDF
          </Button>
        </div>
      </div>
    </main>
  );
}

export default CompraExito;