import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
    <h1 className="font-display text-7xl text-secondary mb-4">404</h1>
    <p className="text-primary/60 mb-8">The luxury you're looking for doesn't exist here.</p>
    <Link to="/" className="btn-luxe">Back to Home</Link>
  </div>
);

export default NotFoundPage;
