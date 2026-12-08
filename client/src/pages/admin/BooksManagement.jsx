
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  BookOpen,
  X,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import bookApi from "../../services/bookApi";

const initialForm = {
  title: "",
  author: "",
  description: "",
  price: "",
  category: "",
  image: "",
  stock: ""
};

export default function BooksManagement() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(initialForm);

  // Load books from Book Service
  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await bookApi.get("/");
      setBooks(response.data.books || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load books. Please check your services."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // Search books
  const filteredBooks = books.filter((book) => {
    const keyword = search.toLowerCase();

    return (
      book.title?.toLowerCase().includes(keyword) ||
      book.author?.toLowerCase().includes(keyword) ||
      book.category?.toLowerCase().includes(keyword)
    );
  });

  // Open Add Book form
  const openAddModal = () => {
    setEditingBook(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Open Edit Book form
  const openEditModal = (book) => {
    setEditingBook(book);

    setForm({
      title: book.title || "",
      author: book.author || "",
      description: book.description || "",
      price: book.price ?? "",
      category: book.category || "",
      image: book.image || "",
      stock: book.stock ?? ""
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Update form values
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Add or Update book
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price < 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    const bookData = {
      title: form.title.trim(),
      author: form.author.trim(),
      description: form.description.trim(),
      price,
      category: form.category.trim(),
      image: form.image.trim(),
      stock
    };

    try {
      setSaving(true);

      if (editingBook) {
        await bookApi.put(`/${editingBook._id}`, bookData);
        setSuccess("Book updated successfully!");
      } else {
        await bookApi.post("/", bookData);
        setSuccess("Book added successfully!");
      }

      setShowModal(false);
      setForm(initialForm);
      setEditingBook(null);

      await fetchBooks();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to save book. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete book
  const handleDelete = async (book) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${book.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await bookApi.delete(`/${book._id}`);

      setSuccess("Book deleted successfully!");
      await fetchBooks();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete book."
      );
    }
  };

  return (
    <div className="container-fluid px-0">

      {/* Page Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Books Management</h3>
          <p className="text-muted mb-0">
            Manage your bookstore inventory and book information.
          </p>
        </div>

        <button
          className="btn btn-primary d-flex align-items-center gap-2"
          onClick={openAddModal}
        >
          <Plus size={18} />
          Add New Book
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="alert alert-success d-flex justify-content-between align-items-center">
          <span>{success}</span>
          <button
            className="btn-close"
            onClick={() => setSuccess("")}
          />
        </div>
      )}

      {error && !showModal && (
        <div className="alert alert-danger d-flex align-items-center gap-2">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="row g-3 mb-4">

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <div className="bg-primary bg-opacity-10 text-primary rounded-3 p-3">
                <BookOpen size={25} />
              </div>

              <div>
                <p className="text-muted mb-1">Total Books</p>
                <h3 className="fw-bold mb-0">
                  {books.length}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <div className="bg-success bg-opacity-10 text-success rounded-3 p-3">
                <BookOpen size={25} />
              </div>

              <div>
                <p className="text-muted mb-1">In Stock</p>
                <h3 className="fw-bold mb-0">
                  {books.filter((book) => book.stock > 0).length}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <div className="bg-danger bg-opacity-10 text-danger rounded-3 p-3">
                <AlertCircle size={25} />
              </div>

              <div>
                <p className="text-muted mb-1">Out of Stock</p>
                <h3 className="fw-bold mb-0">
                  {books.filter((book) => book.stock === 0).length}
                </h3>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Books Table */}
      <div className="card border-0 shadow-sm rounded-4">

        <div className="card-body p-3 p-md-4">

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

            <div>
              <h5 className="fw-bold mb-1">All Books</h5>
              <small className="text-muted">
                {filteredBooks.length} books found
              </small>
            </div>

            <div className="d-flex gap-2 flex-grow-1" style={{ maxWidth: "400px" }}>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <Search size={18} />
                </span>

                <input
                  type="text"
                  className="form-control bg-light border-start-0"
                  placeholder="Search title, author, category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <button
                className="btn btn-outline-secondary"
                onClick={fetchBooks}
                title="Refresh books"
                disabled={loading}
              >
                <RefreshCw size={18} />
              </button>
            </div>

          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" />
              <p className="text-muted mt-3 mb-0">
                Loading books...
              </p>
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="text-center py-5">
              <BookOpen size={45} className="text-muted mb-3" />

              <h6 className="fw-bold">No books found</h6>

              <p className="text-muted">
                Try another search or add a new book.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle table-hover">

                <thead className="table-light">
                  <tr>
                    <th>Book</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredBooks.map((book) => (
                    <tr key={book._id}>

                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <img
                            src={
                              book.image ||
                              "https://placehold.co/60x80?text=Book"
                            }
                            alt={book.title}
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://placehold.co/60x80?text=Book";
                            }}
                            style={{
                              width: "48px",
                              height: "64px",
                              objectFit: "cover",
                              borderRadius: "6px"
                            }}
                          />

                          <div>
                            <div className="fw-semibold">
                              {book.title}
                            </div>
                            <small className="text-muted">
                              ID: {book._id}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>{book.author}</td>

                      <td>
                        <span className="badge bg-light text-dark border">
                          {book.category}
                        </span>
                      </td>

                      <td className="fw-semibold">
                        ${Number(book.price).toFixed(2)}
                      </td>

                      <td>
                        {book.stock > 0 ? (
                          <span className="badge bg-success-subtle text-success">
                            {book.stock} in stock
                          </span>
                        ) : (
                          <span className="badge bg-danger-subtle text-danger">
                            Out of stock
                          </span>
                        )}
                      </td>

                      <td>
                        <div className="d-flex justify-content-center gap-2">

                          <button
                            className="btn btn-sm btn-outline-primary"
                            title="Edit book"
                            onClick={() => openEditModal(book)}
                          >
                            <Edit size={16} />
                          </button>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            title="Delete book"
                            onClick={() => handleDelete(book)}
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center p-3"
          style={{
            background: "rgba(0,0,0,0.55)",
            zIndex: 2000,
            overflowY: "auto"
          }}
        >
          <div
            className="card border-0 shadow-lg rounded-4 w-100"
            style={{
              maxWidth: "650px",
              maxHeight: "95vh",
              overflowY: "auto"
            }}
          >

            <div className="card-header bg-white border-0 p-4 d-flex justify-content-between align-items-center">
              <div>
                <h5 className="fw-bold mb-1">
                  {editingBook ? "Edit Book" : "Add New Book"}
                </h5>

                <small className="text-muted">
                  Enter the book information below.
                </small>
              </div>

              <button
                className="btn btn-light rounded-circle"
                onClick={() => setShowModal(false)}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="card-body px-4 pb-4">

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>

                <div className="row g-3">

                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Book Title *
                    </label>

                    <input
                      type="text"
                      name="title"
                      className="form-control"
                      value={form.title}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Author *
                    </label>

                    <input
                      type="text"
                      name="author"
                      className="form-control"
                      value={form.author}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Category *
                    </label>

                    <input
                      type="text"
                      name="category"
                      className="form-control"
                      value={form.category}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label fw-semibold">
                      Price ($) *
                    </label>

                    <input
                      type="number"
                      name="price"
                      className="form-control"
                      value={form.price}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label fw-semibold">
                      Stock *
                    </label>

                    <input
                      type="number"
                      name="stock"
                      className="form-control"
                      value={form.stock}
                      onChange={handleChange}
                      min="0"
                      step="1"
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Image URL
                    </label>

                    <input
                      type="url"
                      name="image"
                      className="form-control"
                      placeholder="https://example.com/book-image.jpg"
                      value={form.image}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Description *
                    </label>

                    <textarea
                      name="description"
                      className="form-control"
                      rows="4"
                      value={form.description}
                      onChange={handleChange}
                      required
                    />
                  </div>

                </div>

                <div className="d-flex justify-content-end gap-2 mt-4">

                  <button
                    type="button"
                    className="btn btn-light px-4"
                    onClick={() => setShowModal(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary px-4"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingBook
                        ? "Update Book"
                        : "Add Book"}
                  </button>

                </div>

              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
