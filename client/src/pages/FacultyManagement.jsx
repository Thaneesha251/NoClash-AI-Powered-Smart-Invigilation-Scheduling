import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const DEPARTMENTS = [
  'Computer Science',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering'
];

const DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor'
];

function FacultyManagement() {
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering & Pagination State
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    facultyId: '',
    name: '',
    department: DEPARTMENTS[0],
    designation: DESIGNATIONS[0],
    experience: 0,
    subjectsHandling: '',
    email: '',
    phone: ''
  });
  
  const [formValidationError, setFormValidationError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Fetch Faculty List
  const fetchFaculty = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/faculty', {
        params: {
          page,
          limit: 5, // Show 5 per page to easily demonstrate pagination options
          search,
          department
        }
      });
      if (response.data && response.data.success) {
        setFacultyList(response.data.data);
        setTotalPages(response.data.pages);
        setTotalItems(response.data.total);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to fetch faculty profiles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, [page, department]); // Trigger automatically on page or filter change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1); // Reset to page 1 on new search
    fetchFaculty();
  };

  // Open Edit Modal & Populate Form
  const handleOpenEdit = (faculty) => {
    setSelectedFaculty(faculty);
    setFormData({
      facultyId: faculty.facultyId,
      name: faculty.name,
      department: faculty.department,
      designation: faculty.designation,
      experience: faculty.experience,
      subjectsHandling: faculty.subjectsHandling.join(', '),
      email: faculty.email,
      phone: faculty.phone
    });
    setFormValidationError('');
    setShowEditModal(true);
  };

  // Open Add Modal & Reset Form
  const handleOpenAdd = () => {
    setFormData({
      facultyId: '',
      name: '',
      department: DEPARTMENTS[0],
      designation: DESIGNATIONS[0],
      experience: 0,
      subjectsHandling: '',
      email: '',
      phone: ''
    });
    setFormValidationError('');
    setShowAddModal(true);
  };

  // Handle Form Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Form Validation
  const validateForm = () => {
    if (!formData.facultyId.trim()) return 'Faculty ID is required';
    if (!formData.name.trim()) return 'Name is required';
    if (!formData.email.trim()) return 'Email is required';
    if (!formData.phone.trim()) return 'Phone number is required';
    if (!formData.subjectsHandling.trim()) return 'At least one subject is required';
    
    // Check experience is a positive number
    const exp = parseInt(formData.experience, 10);
    if (isNaN(exp) || exp < 0) return 'Experience must be a positive number';

    // Email regex
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(formData.email)) return 'Please provide a valid email';

    return null;
  };

  // Submit Add Faculty
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const validation = validateForm();
    if (validation) {
      setFormValidationError(validation);
      return;
    }

    setFormSubmitting(true);
    setFormValidationError('');
    
    const parsedSubjects = formData.subjectsHandling
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    try {
      const response = await axios.post('/api/faculty', {
        ...formData,
        experience: parseInt(formData.experience, 10) || 0,
        subjectsHandling: parsedSubjects
      });
      if (response.data.success) {
        setShowAddModal(false);
        fetchFaculty();
      }
    } catch (err) {
      setFormValidationError(err.response?.data?.message || 'Failed to add faculty profile.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Submit Edit Faculty
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const validation = validateForm();
    if (validation) {
      setFormValidationError(validation);
      return;
    }

    setFormSubmitting(true);
    setFormValidationError('');

    const parsedSubjects = formData.subjectsHandling
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    try {
      const response = await axios.put(`/api/faculty/${selectedFaculty._id}`, {
        ...formData,
        experience: parseInt(formData.experience, 10) || 0,
        subjectsHandling: parsedSubjects
      });
      if (response.data.success) {
        setShowEditModal(false);
        fetchFaculty();
      }
    } catch (err) {
      setFormValidationError(err.response?.data?.message || 'Failed to update faculty profile.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Delete Faculty Profile
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this faculty profile? This will also delete their login account.')) {
      return;
    }

    try {
      const response = await axios.delete(`/api/faculty/${id}`);
      if (response.data.success) {
        fetchFaculty();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete faculty profile.');
    }
  };

  return (
    <div className="position-relative min-vh-100 d-flex flex-column justify-content-between overflow-hidden">
      {/* Decorative Orbs */}
      <div className="glow-orb-1"></div>
      <div className="glow-orb-2"></div>

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark border-bottom border-secondary border-opacity-10 py-3 position-relative z-1">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center gap-2 brand-font fs-4" to="/dashboard">
            <i className="bi bi-shield-check text-gradient-purple-indigo"></i>
            <span>noClash</span>
          </Link>
          <div className="d-flex align-items-center gap-3">
            <Link to="/dashboard" className="btn btn-secondary-premium py-1.5 px-3 small d-flex align-items-center gap-2">
              <i className="bi bi-chevron-left"></i>
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="container my-auto py-5 position-relative z-1">
        <div className="row g-4">
          <div className="col-12">
            <div className="glass-card p-4">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                <div>
                  <h1 className="brand-font fs-3 text-gradient fw-bold mb-1">Faculty Directory</h1>
                  <p className="text-secondary mb-0 small">Manage college faculty profiles, department designations, and handling subjects.</p>
                </div>
                <button className="btn btn-premium d-flex align-items-center gap-2" onClick={handleOpenAdd}>
                  <i className="bi bi-person-plus-fill"></i>
                  <span>Add Faculty Profile</span>
                </button>
              </div>

              {/* Search & Filter Bar */}
              <form onSubmit={handleSearchSubmit} className="row g-3 mb-4">
                <div className="col-md-5">
                  <div className="input-group">
                    <span className="input-group-text bg-white bg-opacity-5 border-secondary border-opacity-20 text-secondary">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="Search by name, email, or ID..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      autoComplete="off"
                    />
                    <button type="submit" className="btn btn-secondary-premium border-start-0 py-1.5">
                      Search
                    </button>
                  </div>
                </div>
                
                <div className="col-md-4">
                  <select
                    className="form-select glass-input w-100"
                    value={department}
                    onChange={(e) => { setDepartment(e.target.value); setPage(1); }}
                  >
                    <option value="">All Departments</option>
                    {DEPARTMENTS.map((dept, idx) => (
                      <option key={idx} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3 text-md-end">
                  <button 
                    type="button" 
                    className="btn btn-secondary-premium py-1.5 px-3"
                    onClick={() => { setSearch(''); setDepartment(''); setPage(1); }}
                  >
                    Clear Filters
                  </button>
                </div>
              </form>

              {/* Error Message */}
              {error && (
                <div className="alert alert-danger bg-danger bg-opacity-10 border border-danger border-opacity-20 text-danger rounded-4 p-3 mb-4">
                  <i className="bi bi-exclamation-octagon me-2"></i>
                  {error}
                </div>
              )}

              {/* Data Table */}
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary mb-3" role="status"></div>
                  <p className="text-secondary mb-0">Querying faculty profiles...</p>
                </div>
              ) : facultyList.length === 0 ? (
                <div className="text-center py-5 border border-secondary border-opacity-10 rounded-4">
                  <i className="bi bi-people display-4 text-secondary opacity-30 mb-3 d-block"></i>
                  <h5 className="brand-font text-white">No Faculty Found</h5>
                  <p className="text-secondary small col-md-5 mx-auto">Try refining your search text or department filter settings, or add a new faculty profile.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-dark table-hover border-secondary border-opacity-10 align-middle">
                    <thead>
                      <tr className="text-secondary small">
                        <th scope="col" style={{ width: '10%' }}>Faculty ID</th>
                        <th scope="col" style={{ width: '25%' }}>Name</th>
                        <th scope="col" style={{ width: '20%' }}>Department</th>
                        <th scope="col" style={{ width: '25%' }}>Subjects Handling</th>
                        <th scope="col" style={{ width: '10%' }}>Exp.</th>
                        <th scope="col" className="text-end" style={{ width: '10%' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {facultyList.map((fac) => (
                        <tr key={fac._id}>
                          <td className="font-monospace text-gradient-purple-indigo fw-bold small">{fac.facultyId}</td>
                          <td>
                            <div className="fw-semibold text-white">{fac.name}</div>
                            <div className="text-secondary small" style={{ fontSize: '11px' }}>{fac.email} • {fac.phone}</div>
                          </td>
                          <td>
                            <div className="text-white small">{fac.department}</div>
                            <span className="badge bg-secondary bg-opacity-20 text-secondary small border border-secondary border-opacity-20" style={{ fontSize: '10px' }}>
                              {fac.designation}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex flex-wrap gap-1">
                              {fac.subjectsHandling.map((sub, i) => (
                                <span key={i} className="badge bg-white bg-opacity-5 border border-white border-opacity-5 text-secondary px-2 py-1" style={{ fontSize: '10px' }}>
                                  {sub}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="text-white small">{fac.experience} yrs</td>
                          <td className="text-end">
                            <div className="d-flex justify-content-end gap-2">
                              <button 
                                className="btn btn-secondary-premium py-1 px-2.5 small text-primary" 
                                onClick={() => handleOpenEdit(fac)}
                                title="Edit Profile"
                              >
                                <i className="bi bi-pencil-fill"></i>
                              </button>
                              <button 
                                className="btn btn-secondary-premium py-1 px-2.5 small text-danger" 
                                onClick={() => handleDelete(fac._id)}
                                title="Delete Profile"
                              >
                                <i className="bi bi-trash-fill"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Pagination Controls */}
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3 mt-4 pt-3 border-top border-secondary border-opacity-10">
                    <span className="text-secondary small">
                      Showing <strong className="text-white">{facultyList.length}</strong> of <strong className="text-white">{totalItems}</strong> entries
                    </span>
                    <nav aria-label="Page navigation">
                      <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                          <button className="page-link bg-dark border-secondary border-opacity-20 text-secondary" onClick={() => setPage(p => Math.max(1, p - 1))}>
                            Previous
                          </button>
                        </li>
                        {[...Array(totalPages).keys()].map(x => (
                          <li key={x} className={`page-item ${page === x + 1 ? 'active' : ''}`}>
                            <button 
                              className={`page-link border-secondary border-opacity-20 ${page === x + 1 ? 'bg-primary text-white' : 'bg-dark text-secondary'}`}
                              onClick={() => setPage(x + 1)}
                            >
                              {x + 1}
                            </button>
                          </li>
                        ))}
                        <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                          <button className="page-link bg-dark border-secondary border-opacity-20 text-secondary" onClick={() => setPage(p => Math.min(totalPages, p + 1))}>
                            Next
                          </button>
                        </li>
                      </ul>
                    </nav>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Add Faculty Modal */}
      {showAddModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="glass-card w-100 p-4 border border-secondary border-opacity-20 shadow-lg">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="brand-font fs-5 text-gradient fw-bold mb-0">Add Faculty Profile</h4>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowAddModal(false)}></button>
              </div>

              {formValidationError && (
                <div className="alert alert-warning bg-warning bg-opacity-10 border border-warning border-opacity-20 text-warning rounded-3 py-2 px-3 small mb-3">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {formValidationError}
                </div>
              )}

              <form onSubmit={handleAddSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Faculty ID</label>
                    <input 
                      type="text" 
                      className="form-control glass-input font-monospace text-gradient-purple-indigo fw-bold" 
                      placeholder="FAC201" 
                      name="facultyId"
                      value={formData.facultyId} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Full Name</label>
                    <input 
                      type="text" 
                      className="form-control glass-input" 
                      placeholder="Dr. Richard Feynman" 
                      name="name"
                      value={formData.name} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Department</label>
                    <select className="form-select glass-input" name="department" value={formData.department} onChange={handleInputChange}>
                      {DEPARTMENTS.map((dept, idx) => (
                        <option key={idx} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Designation</label>
                    <select className="form-select glass-input" name="designation" value={formData.designation} onChange={handleInputChange}>
                      {DESIGNATIONS.map((desig, idx) => (
                        <option key={idx} value={desig}>{desig}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Experience (Years)</label>
                    <input 
                      type="number" 
                      className="form-control glass-input" 
                      min="0" 
                      name="experience"
                      value={formData.experience} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Phone Number</label>
                    <input 
                      type="text" 
                      className="form-control glass-input" 
                      placeholder="9876543210" 
                      name="phone"
                      value={formData.phone} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary small">Email Address</label>
                    <input 
                      type="email" 
                      className="form-control glass-input" 
                      placeholder="feynman@noclash.edu" 
                      name="email"
                      value={formData.email} 
                      onChange={handleInputChange}
                    />
                    <small className="text-secondary mt-1 d-block" style={{ fontSize: '10px' }}>
                      Note: A login account will be automatically created with default password <strong>Welcome@123</strong>.
                    </small>
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary small">Subjects Handling (Comma-separated)</label>
                    <input 
                      type="text" 
                      className="form-control glass-input" 
                      placeholder="Quantum Physics, Electrodynamics, Statistical Mechanics" 
                      name="subjectsHandling"
                      value={formData.subjectsHandling} 
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top border-secondary border-opacity-10">
                  <button type="button" className="btn btn-secondary-premium btn-sm" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-premium btn-sm" disabled={formSubmitting}>
                    {formSubmitting ? 'Saving Profile...' : 'Save Profile'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Faculty Modal */}
      {showEditModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="glass-card w-100 p-4 border border-secondary border-opacity-20 shadow-lg">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="brand-font fs-5 text-gradient fw-bold mb-0">Edit Faculty Profile</h4>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditModal(false)}></button>
              </div>

              {formValidationError && (
                <div className="alert alert-warning bg-warning bg-opacity-10 border border-warning border-opacity-20 text-warning rounded-3 py-2 px-3 small mb-3">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {formValidationError}
                </div>
              )}

              <form onSubmit={handleEditSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Faculty ID</label>
                    <input 
                      type="text" 
                      className="form-control glass-input font-monospace text-gradient-purple-indigo fw-bold" 
                      placeholder="FAC201" 
                      name="facultyId"
                      value={formData.facultyId} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Full Name</label>
                    <input 
                      type="text" 
                      className="form-control glass-input" 
                      placeholder="Dr. Richard Feynman" 
                      name="name"
                      value={formData.name} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Department</label>
                    <select className="form-select glass-input" name="department" value={formData.department} onChange={handleInputChange}>
                      {DEPARTMENTS.map((dept, idx) => (
                        <option key={idx} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Designation</label>
                    <select className="form-select glass-input" name="designation" value={formData.designation} onChange={handleInputChange}>
                      {DESIGNATIONS.map((desig, idx) => (
                        <option key={idx} value={desig}>{desig}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Experience (Years)</label>
                    <input 
                      type="number" 
                      className="form-control glass-input" 
                      min="0" 
                      name="experience"
                      value={formData.experience} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Phone Number</label>
                    <input 
                      type="text" 
                      className="form-control glass-input" 
                      placeholder="9876543210" 
                      name="phone"
                      value={formData.phone} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary small">Email Address</label>
                    <input 
                      type="email" 
                      className="form-control glass-input" 
                      placeholder="feynman@noclash.edu" 
                      name="email"
                      value={formData.email} 
                      onChange={handleInputChange}
                    />
                    <small className="text-secondary mt-1 d-block" style={{ fontSize: '10px' }}>
                      Updating email will automatically sync changes to their user login profile.
                    </small>
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary small">Subjects Handling (Comma-separated)</label>
                    <input 
                      type="text" 
                      className="form-control glass-input" 
                      placeholder="Quantum Physics, Electrodynamics, Statistical Mechanics" 
                      name="subjectsHandling"
                      value={formData.subjectsHandling} 
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top border-secondary border-opacity-10">
                  <button type="button" className="btn btn-secondary-premium btn-sm" onClick={() => setShowEditModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-premium btn-sm" disabled={formSubmitting}>
                    {formSubmitting ? 'Updating Profile...' : 'Update Profile'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-top border-secondary border-opacity-10 py-4 position-relative z-1 bg-black bg-opacity-30">
        <div className="container text-center">
          <span className="text-secondary small">© 2026 noClash. Admin Panel Protected Area.</span>
        </div>
      </footer>
    </div>
  );
}

export default FacultyManagement;
