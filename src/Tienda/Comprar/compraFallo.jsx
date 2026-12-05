import { BsChevronLeft, BsXCircle } from "react-icons/bs";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import './boleta.css';

function CompraFallo() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const compraId = searchParams.get('compraId') || location.state?.compraId;
  const errorMsg = searchParams.get('error') || location.state?.errorMsg;

  return (
    <main className="container-fluid my-4 pagina_boleta">
      <div className="wireframe-box p-4 mb-5">
        <Button as={Link} to="/home" className="boton_inicio mb-3">
          <BsChevronLeft className='me-1'/>Volver al Inicio
        </Button>

        <div className="p-4 bg-white text-center rounded shadow-sm">
          <h1 className="mt-4 text-danger d-flex align-items-center justify-content-center">
            <BsXCircle className="me-2 text-danger" />
            No se pudo realizar el pago {compraId ? `nro #${compraId}` : ''}
          </h1>

          <Card className="mt-4 mb-4 text-center border-0 shadow-none">
            <Card.Body className="bg-white">
              <Card.Title className="text-secondary fw-bold mb-3">
                Ocurrió un problema con la transacción
              </Card.Title>
              <Card.Text className="text-muted fs-6">
                {errorMsg || "Su pago no pudo ser procesado. Por favor, verifique sus datos de pago e intente nuevamente."}
              </Card.Text>
            </Card.Body>
          </Card>

          <div className="my-4">
            <Button
              className="boton_principal px-4"
              size="lg"
              onClick={() => navigate("/compras", { state: { reintentarCompraId: compraId } })}
            >
              Volver a Realizar el Pago
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default CompraFallo;