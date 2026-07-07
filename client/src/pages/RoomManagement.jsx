import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const BUILDINGS = [
  'Main Building',
  'Science Block',
  'Newton Hall'
];

function RoomManagement() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering & Search
  const [search, setSearch] = useState('');
  const [building, setBuilding] = useState('');
  const [availability, setAvailability] = useState('');

  // Modal controls
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    roomNumber: '',
    capacity: '',
    building: BUILDINGS[0],
    floor: '',
    availability: true
  });

  const [formValidationError, setFormValidationError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Fetch Rooms from API
  const fetchRooms = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/room', {
        params: {
          search,
          building,
          availability: availability !== '' ? availability : undefined
        }
      });
      if (response.data && response.data.success) {
        setRooms(response.data.data);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to load exam rooms.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [building, availability]); // Fetch on filter changes automatically

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRooms();
  };

  const handleOpenAdd = () => {
    setFormData({
      roomNumber: '',
      capacity: '',
      building: BUILDINGS[0],
      floor: '',
      availability: true
    });
    setFormValidationError('');
    setShowAddModal(true);
  };

  const handleOpenEdit = (room) => {
    setSelectedRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      capacity: room.capacity.toString(),
      building: room.building,
      floor: room.floor.toString(),
      availability: room.availability
    });
    setFormValidationError('');
    setShowEditModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const validateForm = () => {
    if (!formData.roomNumber.trim()) return 'Room number is required';
    
    const cap = parseInt(formData.capacity, 10);
    if (isNaN(cap) || cap <= 0) return 'Capacity must be a positive integer greater than 0';

    if (!formData.building.trim()) return 'Building block is required';
    
    const flr = parseInt(formData.floor, 10);
    if (isNaN(flr)) return 'Floor number is required';

    return null;
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    const validation = validateForm();
    if (validation) {
      setFormValidationError(validation);
      return;
    }

    setFormSubmitting(true);
    setFormValidationError('');
    try {
      const response = await axios.post('/api/room', {
        ...formData,
        capacity: parseInt(formData.capacity, 10),
        floor: parseInt(formData.floor, 10)
      });
      if (response.data.success) {
        setShowAddModal(false);
        fetchRooms();
      }
    } catch (err) {
      setFormValidationError(err.response?.data?.message || 'Failed to add exam room.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const validation = validateForm();
    if (validation) {
      setFormValidationError(validation);
      return;
    }

    setFormSubmitting(true);
    setFormValidationError('');
    try {
      const response = await axios.put(`/api/room/${selectedRoom._id}`, {
        ...formData,
        capacity: parseInt(formData.capacity, 10),
        floor: parseInt(formData.floor, 10)
      });
      if (response.data.success) {
        setShowEditModal(false);
        fetchRooms();
      }
    } catch (err) {
      setFormValidationError(err.response?.data?.message || 'Failed to update exam room.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this exam room? This may cause schedule conflicts if assigned to ongoing exams.')) {
      return;
    }

    try {
      const response = await axios.delete(`/api/room/${id}`);
      if (response.data.success) {
        fetchRooms();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete exam room.');
    }
  };

  // Quick toggle availability directly in row
  const toggleAvailability = async (room) => {
    try {
      const response = await axios.put(`/api/room/${room._id}`, {
        availability: !room.availability
      });
      if (response.data.success) {
        // Optimistically or directly refresh
        fetchRooms();
      }
    } catch (err) {
      alert('Failed to update room availability.');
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
                  <h1 className="brand-font fs-3 text-gradient fw-bold mb-1">Room Directory</h1>
                  <p className="text-secondary mb-0 small">Manage college examination halls, room capacities, building blocks, and availability status.</p>
                </div>
                <button className="btn btn-premium d-flex align-items-center gap-2" onClick={handleOpenAdd}>
                  <i className="bi bi-door-open-fill"></i>
                  <span>Add Exam Room</span>
                </button>
              </div>

              {/* Search & Filter Bar */}
              <form onSubmit={handleSearchSubmit} className="row g-3 mb-4">
                <div className="col-md-4">
                  <div className="input-group">
                    <span className="input-group-text bg-white bg-opacity-5 border-secondary border-opacity-20 text-secondary">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="Search room number..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <button type="submit" className="btn btn-secondary-premium border-start-0 py-1.5">
                      Search
                    </button>
                  </div>
                </div>

                <div className="col-md-3">
                  <select
                    className="form-select glass-input w-100"
                    value={building}
                    onChange={(e) => setBuilding(e.target.value)}
                  >
                    <option value="">All Buildings</option>
                    {BUILDINGS.map((bld, idx) => (
                      <option key={idx} value={bld}>{bld}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3">
                  <select
                    className="form-select glass-input w-100"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                  >
                    <option value="">All Statuses</option>
                    <option value="true">Available</option>
                    <option value="false">Unavailable</option>
                  </select>
                </div>

                <div className="col-md-2 text-md-end">
                  <button 
                    type="button" 
                    className="btn btn-secondary-premium py-1.5 px-3 w-100"
                    onClick={() => { setSearch(''); setBuilding(''); setAvailability(''); }}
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
                  <p className="text-secondary mb-0">Querying room database...</p>
                </div>
              ) : rooms.length === 0 ? (
                <div className="text-center py-5 border border-secondary border-opacity-10 rounded-4">
                  <i className="bi bi-door-closed display-4 text-secondary opacity-30 mb-3 d-block"></i>
                  <h5 className="brand-font text-white">No Rooms Found</h5>
                  <p className="text-secondary small col-md-5 mx-auto">Try refining your search keyword or selection filters, or schedule a new exam room slot.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-dark table-hover border-secondary border-opacity-10 align-middle">
                    <thead>
                      <tr className="text-secondary small">
                        <th scope="col" style={{ width: '20%' }}>Room Number</th>
                        <th scope="col" style={{ width: '20%' }}>Building</th>
                        <th scope="col" style={{ width: '15%' }}>Floor</th>
                        <th scope="col" style={{ width: '15%' }}>Capacity</th>
                        <th scope="col" style={{ width: '15%' }}>Availability</th>
                        <th scope="col" className="text-end" style={{ width: '15%' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rooms.map((room) => (
                        <tr key={room._id}>
                          <td className="font-monospace text-gradient-purple-indigo fw-bold small fs-6">{room.roomNumber}</td>
                          <td className="text-white fw-semibold">{room.building}</td>
                          <td className="text-secondary small">Floor {room.floor}</td>
                          <td className="text-white">
                            <span className="badge bg-secondary bg-opacity-20 text-secondary border border-secondary border-opacity-20 px-2 py-1">
                              {room.capacity} seats
                            </span>
                          </td>
                          <td>
                            <button
                              onClick={() => toggleAvailability(room)}
                              className={`btn btn-sm badge py-1 px-2.5 rounded-3 d-flex align-items-center gap-1.5 border ${
                                room.availability
                                  ? 'bg-success bg-opacity-10 text-success border-success border-opacity-25'
                                  : 'bg-danger bg-opacity-10 text-danger border-danger border-opacity-25'
                              }`}
                              style={{ fontSize: '11px' }}
                              title="Click to toggle availability"
                            >
                              <span
                                className={`rounded-circle d-inline-block`}
                                style={{
                                  width: '6px',
                                  height: '6px',
                                  backgroundColor: room.availability ? '#198754' : '#dc3545'
                                }}
                              ></span>
                              <span>{room.availability ? 'Available' : 'Unavailable'}</span>
                            </button>
                          </td>
                          <td className="text-end">
                            <div className="d-flex justify-content-end gap-2">
                              <button 
                                className="btn btn-secondary-premium py-1 px-2.5 small text-primary" 
                                onClick={() => handleOpenEdit(room)}
                                title="Edit Room"
                              >
                                <i className="bi bi-pencil-fill"></i>
                              </button>
                              <button 
                                className="btn btn-secondary-premium py-1 px-2.5 small text-danger" 
                                onClick={() => handleDelete(room._id)}
                                title="Delete Room"
                              >
                                <i className="bi bi-trash-fill"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="small text-secondary mt-3">
                    <i className="bi bi-info-circle me-1.5"></i>
                    Tip: Click the availability badge to quickly toggle a room's active status.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Add Room Modal */}
      {showAddModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-md">
            <div className="glass-card w-100 p-4 border border-secondary border-opacity-20 shadow-lg">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="brand-font fs-5 text-gradient fw-bold mb-0">Add Exam Room</h4>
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
                  <div className="col-12">
                    <label className="form-label text-secondary small">Room Number</label>
                    <input 
                      type="text" 
                      className="form-control glass-input font-monospace text-gradient-purple-indigo fw-bold" 
                      placeholder="LH-101 or Lab 2" 
                      name="roomNumber"
                      value={formData.roomNumber} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary small">Building Block</label>
                    <select className="form-select glass-input" name="building" value={formData.building} onChange={handleInputChange}>
                      {BUILDINGS.map((bld, idx) => (
                        <option key={idx} value={bld}>{bld}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Floor</label>
                    <input 
                      type="number" 
                      className="form-control glass-input" 
                      placeholder="1" 
                      name="floor"
                      value={formData.floor} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Student Capacity</label>
                    <input 
                      type="number" 
                      className="form-control glass-input" 
                      placeholder="40" 
                      name="capacity"
                      value={formData.capacity} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12">
                    <div className="form-check form-switch mt-2">
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        id="addAvailability" 
                        name="availability"
                        checked={formData.availability}
                        onChange={handleInputChange}
                      />
                      <label className="form-check-label text-white small" htmlFor="addAvailability">
                        Room Available for Schedules
                      </label>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top border-secondary border-opacity-10">
                  <button type="button" className="btn btn-secondary-premium btn-sm" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-premium btn-sm" disabled={formSubmitting}>
                    {formSubmitting ? 'Saving Room...' : 'Save Room'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Room Modal */}
      {showEditModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-md">
            <div className="glass-card w-100 p-4 border border-secondary border-opacity-20 shadow-lg">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="brand-font fs-5 text-gradient fw-bold mb-0">Edit Exam Room</h4>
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
                  <div className="col-12">
                    <label className="form-label text-secondary small">Room Number</label>
                    <input 
                      type="text" 
                      className="form-control glass-input font-monospace text-gradient-purple-indigo fw-bold" 
                      placeholder="LH-101 or Lab 2" 
                      name="roomNumber"
                      value={formData.roomNumber} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary small">Building Block</label>
                    <select className="form-select glass-input" name="building" value={formData.building} onChange={handleInputChange}>
                      {BUILDINGS.map((bld, idx) => (
                        <option key={idx} value={bld}>{bld}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Floor</label>
                    <input 
                      type="number" 
                      className="form-control glass-input" 
                      placeholder="1" 
                      name="floor"
                      value={formData.floor} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Student Capacity</label>
                    <input 
                      type="number" 
                      className="form-control glass-input" 
                      placeholder="40" 
                      name="capacity"
                      value={formData.capacity} 
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12">
                    <div className="form-check form-switch mt-2">
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        id="editAvailability" 
                        name="availability"
                        checked={formData.availability}
                        onChange={handleInputChange}
                      />
                      <label className="form-check-label text-white small" htmlFor="editAvailability">
                        Room Available for Schedules
                      </label>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top border-secondary border-opacity-10">
                  <button type="button" className="btn btn-secondary-premium btn-sm" onClick={() => setShowEditModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-premium btn-sm" disabled={formSubmitting}>
                    {formSubmitting ? 'Updating Room...' : 'Update Room'}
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

export default RoomManagement;
