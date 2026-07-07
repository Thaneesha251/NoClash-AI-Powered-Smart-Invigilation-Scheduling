import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const DEPARTMENTS = [
  'Computer Science',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering'
];

function ExamManagement() {
  const [exams, setExams] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters, Search & Sort
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [sortOrder, setSortOrder] = useState('date_asc'); // Default date ascending

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    subject: '',
    semester: '',
    date: '',
    time: '09:30 AM',
    duration: 3,
    department: DEPARTMENTS[0],
    numberOfStudents: 30,
    invigilatorId: '',
    roomId: ''
  });

  const [formValidationError, setFormValidationError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // Fetch Exams list
  const fetchExams = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/exam', {
        params: {
          search,
          department,
          sort: sortOrder
        }
      });
      if (response.data && response.data.success) {
        setExams(response.data.data);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to fetch exam schedules.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Auxiliary lists (active rooms and faculty profiles)
  const fetchRoomsAndFaculty = async () => {
    try {
      const [rRes, fRes] = await Promise.all([
        axios.get('/api/room'),
        axios.get('/api/faculty')
      ]);
      if (rRes.data && rRes.data.success) {
        // Filter to display only active/available rooms
        setRooms(rRes.data.data.filter(r => r.availability));
      }
      if (fRes.data && fRes.data.success) {
        setFacultyList(fRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load auxiliary scheduling lists:', err);
    }
  };

  useEffect(() => {
    fetchExams();
    fetchRoomsAndFaculty();
  }, [department, sortOrder]); // Re-fetch on filter or sorting change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchExams();
  };

  const handleOpenAdd = () => {
    setFormData({
      subject: '',
      semester: '',
      date: '',
      time: '09:30 AM',
      duration: 3,
      department: DEPARTMENTS[0],
      numberOfStudents: 30,
      invigilatorId: '',
      roomId: ''
    });
    setFormValidationError('');
    setShowAddModal(true);
  };

  const handleOpenEdit = (exam) => {
    setSelectedExam(exam);
    // Format date string from DB (YYYY-MM-DD) for HTML5 date input
    const formattedDate = exam.date ? exam.date.substring(0, 10) : '';
    setFormData({
      subject: exam.subject,
      semester: exam.semester,
      date: formattedDate,
      time: exam.time,
      duration: exam.duration,
      department: exam.department,
      numberOfStudents: exam.numberOfStudents,
      invigilatorId: exam.invigilatorId || '',
      roomId: exam.roomId || ''
    });
    setFormValidationError('');
    setShowEditModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.subject.trim()) return 'Subject name is required';
    if (!formData.semester.trim()) return 'Semester details are required';
    if (!formData.date) return 'Exam date is required';
    if (!formData.time.trim()) return 'Time slot is required';
    
    const dur = parseFloat(formData.duration);
    if (isNaN(dur) || dur <= 0) return 'Duration must be greater than 0';

    const stud = parseInt(formData.numberOfStudents, 10);
    if (isNaN(stud) || stud <= 0) return 'Number of students must be at least 1';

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
      const response = await axios.post('/api/exam', {
        ...formData,
        duration: parseFloat(formData.duration) || 0,
        numberOfStudents: parseInt(formData.numberOfStudents, 10) || 0
      });
      if (response.data.success) {
        setShowAddModal(false);
        fetchExams();
      }
    } catch (err) {
      setFormValidationError(err.response?.data?.message || 'Failed to schedule exam.');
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
      const response = await axios.put(`/api/exam/${selectedExam._id}`, {
        ...formData,
        duration: parseFloat(formData.duration) || 0,
        numberOfStudents: parseInt(formData.numberOfStudents, 10) || 0
      });
      if (response.data.success) {
        setShowEditModal(false);
        fetchExams();
      }
    } catch (err) {
      setFormValidationError(err.response?.data?.message || 'Failed to update exam details.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this exam slot? This will cancel any linked assignments.')) {
      return;
    }

    try {
      const response = await axios.delete(`/api/exam/${id}`);
      if (response.data.success) {
        fetchExams();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete exam.');
    }
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'date_asc' ? 'date_desc' : 'date_asc');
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
                  <h1 className="brand-font fs-3 text-gradient fw-bold mb-1">Exam Schedules</h1>
                  <p className="text-secondary mb-0 small">Create and modify academic exam slots to provision conflict-free assignments.</p>
                </div>
                <button className="btn btn-premium d-flex align-items-center gap-2" onClick={handleOpenAdd}>
                  <i className="bi bi-calendar-plus-fill"></i>
                  <span>Schedule New Exam</span>
                </button>
              </div>

              {/* Filters & Search */}
              <form onSubmit={handleSearchSubmit} className="row g-3 mb-4">
                <div className="col-md-5">
                  <div className="input-group">
                    <span className="input-group-text bg-white bg-opacity-5 border-secondary border-opacity-20 text-secondary">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="Search subject..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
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
                    onChange={(e) => { setDepartment(e.target.value); }}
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
                    onClick={() => { setSearch(''); setDepartment(''); }}
                  >
                    Clear Filters
                  </button>
                </div>
              </form>

              {/* Error Block */}
              {error && (
                <div className="alert alert-danger bg-danger bg-opacity-10 border border-danger border-opacity-20 text-danger rounded-4 p-3 mb-4">
                  <i className="bi bi-exclamation-octagon me-2"></i>
                  {error}
                </div>
              )}

              {/* Exams Table */}
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary mb-3" role="status"></div>
                  <p className="text-secondary mb-0">Querying exam slots...</p>
                </div>
              ) : exams.length === 0 ? (
                <div className="text-center py-5 border border-secondary border-opacity-10 rounded-4">
                  <i className="bi bi-calendar3 display-4 text-secondary opacity-30 mb-3 d-block"></i>
                  <h5 className="brand-font text-white">No Exams Scheduled</h5>
                  <p className="text-secondary small col-md-5 mx-auto">Try refining your subject search, or register a new exam slot.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-dark table-hover border-secondary border-opacity-10 align-middle">
                    <thead>
                      <tr className="text-secondary small">
                        <th scope="col" style={{ width: '22%' }}>Subject / Semester</th>
                        <th 
                          scope="col" 
                          style={{ width: '18%', cursor: 'pointer' }}
                          onClick={toggleSortOrder}
                          title="Toggle sort order by date"
                        >
                          Date <i className={`bi bi-arrow-down-up ms-1 small ${sortOrder.startsWith('date') ? 'text-primary' : 'text-secondary'}`}></i>
                          <span className="small text-secondary font-monospace ms-1" style={{ fontSize: '10px' }}>
                            ({sortOrder === 'date_asc' ? 'oldest' : 'newest'})
                          </span>
                        </th>
                        <th scope="col" style={{ width: '12%' }}>Time Slot</th>
                        <th scope="col" style={{ width: '15%' }}>Department</th>
                        <th scope="col" style={{ width: '12%' }}>Students / Hours</th>
                        <th scope="col" style={{ width: '15%' }}>Assigned Staff / Hall</th>
                        <th scope="col" className="text-end" style={{ width: '6%' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exams.map((exam) => (
                        <tr key={exam._id}>
                          <td>
                            <div className="fw-semibold text-white">{exam.subject}</div>
                            <span className="badge bg-secondary bg-opacity-20 text-secondary small border border-secondary border-opacity-20" style={{ fontSize: '10px' }}>
                              {exam.semester}
                            </span>
                          </td>
                          <td className="text-white small">
                            {new Date(exam.date).toLocaleDateString('en-US', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </td>
                          <td>
                            <span className="fw-semibold text-white">{exam.time}</span>
                          </td>
                          <td>
                            <span className="text-secondary small">{exam.department}</span>
                          </td>
                          <td>
                            <div className="text-white small">{exam.numberOfStudents} Students</div>
                            <div className="text-secondary small" style={{ fontSize: '11px' }}>{exam.duration} hrs</div>
                          </td>
                          <td>
                            {exam.invigilatorName ? (
                              <div className="fw-semibold text-white small">
                                <i className="bi bi-person-fill text-gradient-purple-indigo me-1"></i>
                                {exam.invigilatorName}
                              </div>
                            ) : (
                              <div className="text-secondary small font-monospace" style={{ fontSize: '11px' }}>Unassigned Staff</div>
                            )}
                            {exam.roomNumber ? (
                              <span 
                                className="badge bg-purple bg-opacity-10 text-gradient-purple-indigo border border-purple border-opacity-10 mt-1 d-inline-block small"
                                style={{ fontSize: '10px' }}
                              >
                                <i className="bi bi-door-open me-1"></i>
                                Hall {exam.roomNumber}
                              </span>
                            ) : (
                              <span className="text-secondary small font-monospace d-block mt-0.5" style={{ fontSize: '10px' }}>Unassigned Hall</span>
                            )}
                          </td>
                          <td className="text-end">
                            <div className="d-flex justify-content-end gap-2">
                              <button
                                className="btn btn-secondary-premium py-1 px-2.5 small text-primary"
                                onClick={() => handleOpenEdit(exam)}
                                title="Edit Exam Details"
                              >
                                <i className="bi bi-pencil-fill"></i>
                              </button>
                              <button
                                className="btn btn-secondary-premium py-1 px-2.5 small text-danger"
                                onClick={() => handleDelete(exam._id)}
                                title="Delete Exam"
                              >
                                <i className="bi bi-trash-fill"></i>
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
        </div>
      </main>

      {/* Add Exam Modal */}
      {showAddModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="glass-card w-100 p-4 border border-secondary border-opacity-20 shadow-lg">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="brand-font fs-5 text-gradient fw-bold mb-0">Schedule Exam Slot</h4>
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
                    <label className="form-label text-secondary small">Subject Name</label>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="e.g. Compiler Design"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Semester</label>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="e.g. Semester 5"
                      name="semester"
                      value={formData.semester}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Exam Date</label>
                    <input
                      type="date"
                      className="form-control glass-input text-white"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Time Slot / Start Time</label>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="e.g. 09:30 AM or Afternoon"
                      name="time"
                      value={formData.time}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Duration (Hours)</label>
                    <input
                      type="number"
                      className="form-control glass-input"
                      step="0.5"
                      min="0.5"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Number of Students</label>
                    <input
                      type="number"
                      className="form-control glass-input"
                      min="1"
                      name="numberOfStudents"
                      value={formData.numberOfStudents}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary small">Department</label>
                    <select className="form-select glass-input" name="department" value={formData.department} onChange={handleInputChange}>
                      {DEPARTMENTS.map((dept, idx) => (
                        <option key={idx} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  {/* Manual Assignment Options */}
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Assign Invigilator (Optional)</label>
                    <select className="form-select glass-input" name="invigilatorId" value={formData.invigilatorId} onChange={handleInputChange}>
                      <option value="">-- No Assignment --</option>
                      {facultyList.map((f) => (
                        <option key={f._id} value={f.userId}>{f.name} ({f.department})</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Assign Exam Hall (Optional)</label>
                    <select className="form-select glass-input" name="roomId" value={formData.roomId} onChange={handleInputChange}>
                      <option value="">-- No Assignment --</option>
                      {rooms.map((r) => (
                        <option key={r._id} value={r._id}>{r.roomNumber} (Capacity: {r.capacity})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top border-secondary border-opacity-10">
                  <button type="button" className="btn btn-secondary-premium btn-sm" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-premium btn-sm" disabled={formSubmitting}>
                    {formSubmitting ? 'Scheduling...' : 'Save Exam'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Exam Modal */}
      {showEditModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }} tabIndex="-1">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="glass-card w-100 p-4 border border-secondary border-opacity-20 shadow-lg">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="brand-font fs-5 text-gradient fw-bold mb-0">Edit Exam Details</h4>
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
                    <label className="form-label text-secondary small">Subject Name</label>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="e.g. Compiler Design"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Semester</label>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="e.g. Semester 5"
                      name="semester"
                      value={formData.semester}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Exam Date</label>
                    <input
                      type="date"
                      className="form-control glass-input text-white"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Time Slot / Start Time</label>
                    <input
                      type="text"
                      className="form-control glass-input"
                      placeholder="e.g. 09:30 AM or Afternoon"
                      name="time"
                      value={formData.time}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Duration (Hours)</label>
                    <input
                      type="number"
                      className="form-control glass-input"
                      step="0.5"
                      min="0.5"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Number of Students</label>
                    <input
                      type="number"
                      className="form-control glass-input"
                      min="1"
                      name="numberOfStudents"
                      value={formData.numberOfStudents}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label text-secondary small">Department</label>
                    <select className="form-select glass-input" name="department" value={formData.department} onChange={handleInputChange}>
                      {DEPARTMENTS.map((dept, idx) => (
                        <option key={idx} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  {/* Manual Assignment Options */}
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Assign Invigilator (Optional)</label>
                    <select className="form-select glass-input" name="invigilatorId" value={formData.invigilatorId} onChange={handleInputChange}>
                      <option value="">-- No Assignment --</option>
                      {facultyList.map((f) => (
                        <option key={f._id} value={f.userId}>{f.name} ({f.department})</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label text-secondary small">Assign Exam Hall (Optional)</label>
                    <select className="form-select glass-input" name="roomId" value={formData.roomId} onChange={handleInputChange}>
                      <option value="">-- No Assignment --</option>
                      {rooms.map((r) => (
                        <option key={r._id} value={r._id}>{r.roomNumber} (Capacity: {r.capacity})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-3 mt-4 pt-3 border-top border-secondary border-opacity-10">
                  <button type="button" className="btn btn-secondary-premium btn-sm" onClick={() => setShowEditModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-premium btn-sm" disabled={formSubmitting}>
                    {formSubmitting ? 'Updating...' : 'Update Exam'}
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

export default ExamManagement;
