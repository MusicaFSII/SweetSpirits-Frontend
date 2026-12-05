import Logo from '../../assets/logo2.png';
import './contacto.css';
import { useState } from 'react';
import Row from 'react-bootstrap/Row';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Alert from 'react-bootstrap/Alert';
import {BsEnvelopeAt, BsPhone, BsSend, BsClock, BsInstagram} from 'react-icons/bs';

const estadoInicial = {
  correo: '',
  nombre: '',
  apellido: '',
  comentario: ''
};

const tarjetasInfo = [
  { titulo: 'Teléfono', texto: '+56 9 5555 0123', icono: <BsPhone /> },
  { titulo: 'Email', texto: 'dulces@sweetspirits.cl', icono: <BsEnvelopeAt /> },
  { titulo: 'Horario', texto: 'Mar a Dom, 10:00 a 19:00 hrs', icono: <BsClock /> },
  { titulo: 'Instagram', texto: '@sweetspirits.patisserie', icono: <BsInstagram /> }
];

function Contacto() {
  const [datos, setDatos] = useState(estadoInicial);
  const [mensaje, setMensaje] = useState('');
  const [varianteAlert, setVarianteAlert] = useState('danger');
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatos((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setEnviando(true);

    try {
      const response = await fetch('/api/v1/comentarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(datos)
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setVarianteAlert('success');
        setMensaje('¡Tu mensaje llego a la pasteleria! Te responderemos pronto 🍓');
        setDatos(estadoInicial);
      } else {
        setVarianteAlert('danger');
        setMensaje(data.error || 'Ocurrio un error al enviar el mensaje');
      }
    } catch (error) {
      setVarianteAlert('danger');
      setMensaje('Oh no, el mensaje no pudo ser enviado. Intentalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="contacto">
      <div className="contenedor_logo">
        <img src={Logo} alt="Logo Sweet Spirits" />
      </div>

      <Container className="contenedor">
        <Row xs={1} md={2} className="g-4 align-items-start">
          {/* Tarjetas de contacto */}
          <Col md={5} lg={4}>
            <div className="d-flex flex-column gap-3">
              {tarjetasInfo.map((info) => (
                <Card key={info.titulo} className="tarjeta_contacto_item">
                  <Card.Body className="d-flex align-items-center gap-3">
                    <div className="icono_box">{info.icono}</div>
                    <div className="info_contacto">
                      <Card.Title className="titulo_card fw-bold">
                        {info.titulo}
                      </Card.Title>
                      <Card.Text className="subtexto_card">{info.texto}</Card.Text>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          </Col>

          {/* Formulario de contacto */}
          <Col md={7} lg={8}>
            <div className="contenedor_formulario_contacto">
              <h2>Cuéntanos tu antojo dulce 🍰</h2>

              <form onSubmit={handleSubmit}>
                {mensaje && <Alert variant={varianteAlert}>{mensaje}</Alert>}

                <label htmlFor="correo">Correo</label>
                <input
                  id="correo"
                  className="form-control"
                  maxLength="100"
                  name="correo"
                  placeholder="Correo electrónico"
                  type="email"
                  required
                  value={datos.correo}
                  onChange={handleChange}
                />

                <label htmlFor="nombre">Nombre</label>
                <input
                  id="nombre"
                  className="form-control"
                  maxLength="100"
                  name="nombre"
                  placeholder="Nombre"
                  type="text"
                  required
                  value={datos.nombre}
                  onChange={handleChange}
                />

                <label htmlFor="apellido">Apellido</label>
                <input
                  id="apellido"
                  className="form-control"
                  maxLength="100"
                  name="apellido"
                  placeholder="Apellido"
                  type="text"
                  required
                  value={datos.apellido}
                  onChange={handleChange}
                />

                <label htmlFor="comentario">Tu mensaje</label>
                <textarea
                  id="comentario"
                  className="form-control"
                  maxLength="500"
                  name="comentario"
                  placeholder="Pedidos, tortas por encargo, sugerencias o cualquier receta que quieras compartir..."
                  required
                  rows="4"
                  value={datos.comentario}
                  onChange={handleChange}
                />

                <button className="btn btn-primary" type="submit" disabled={enviando}>
                  <BsSend className="me-2" />
                  {enviando ? 'Enviando...' : 'Enviar mensaje mágico'}
                </button>
              </form>
            </div>
          </Col>
        </Row>
      </Container>
    </main>
  );
}

export default Contacto;