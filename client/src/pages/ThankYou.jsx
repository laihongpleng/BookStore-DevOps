import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";

export default function ThankYou() {
  return (
    <div className="container text-center my-5">
      <CheckCircle size={72} color="#28a745" className="mb-3" />
      <h2 className="mb-3">Thank you for your order!</h2>
      <p className="mb-4">
        We've received your order and will process it shortly. You’ll get a confirmation via phone or email.
      </p>
      <div className="d-flex justify-content-center gap-3">
        <Link to="/Profile" className="btn btn-primary">
          View Orders
        </Link>
        <Link to="/" className="btn btn-success">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
