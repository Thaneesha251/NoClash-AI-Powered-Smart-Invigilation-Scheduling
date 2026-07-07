import React from 'react';

function DashboardCards({ stats, loading }) {
  const cards = [
    {
      title: 'Total Faculty',
      value: stats?.totalFaculty,
      description: 'Active teaching profiles',
      icon: 'bi-people-fill',
      gradient: 'linear-gradient(135deg, #3498db, #2980b9)',
      border: 'rgba(52, 152, 219, 0.2)'
    },
    {
      title: 'Total Exams',
      value: stats?.totalExams,
      description: 'Scheduled exams count',
      icon: 'bi-calendar3-event',
      gradient: 'linear-gradient(135deg, #9b59b6, #8e44ad)',
      border: 'rgba(155, 89, 182, 0.2)'
    },
    {
      title: 'Available Rooms',
      value: stats?.availableRooms,
      description: 'Halls ready for exams',
      icon: 'bi-door-open-fill',
      gradient: 'linear-gradient(135deg, #2ecc71, #27ae60)',
      border: 'rgba(46, 204, 113, 0.2)'
    },
    {
      title: "Today's Exams",
      value: stats?.todaysExams,
      description: 'Exams conducted today',
      icon: 'bi-clock-fill',
      gradient: 'linear-gradient(135deg, #1abc9c, #16a085)',
      border: 'rgba(26, 188, 156, 0.2)'
    },
    {
      title: 'Generated Duties',
      value: stats?.generatedDuties,
      description: 'Assigned invigilators',
      icon: 'bi-shield-check',
      gradient: 'linear-gradient(135deg, #3f51b5, #1a237e)',
      border: 'rgba(63, 81, 181, 0.2)'
    },
    {
      title: 'Conflicts Found',
      value: stats?.conflictsFound,
      description: 'Requires schedule tuning',
      icon: 'bi-exclamation-triangle',
      gradient: stats?.conflictsFound > 0 
        ? 'linear-gradient(135deg, #e74c3c, #c0392b)' 
        : 'linear-gradient(135deg, #7f8c8d, #95a5a6)',
      border: stats?.conflictsFound > 0 
        ? 'rgba(231, 76, 60, 0.4)' 
        : 'rgba(127, 140, 141, 0.2)',
      valueColor: stats?.conflictsFound > 0 ? '#ff7675' : '#ffffff'
    },
    {
      title: 'Pending Leaves',
      value: stats?.pendingLeaveRequests,
      description: 'Pending faculty requests',
      icon: 'bi-calendar-x-fill',
      gradient: 'linear-gradient(135deg, #e67e22, #d35400)',
      border: 'rgba(230, 126, 34, 0.2)'
    }
  ];

  if (loading) {
    return (
      <div className="row g-3">
        {Array.from({ length: 7 }).map((_, idx) => (
          <div className="col-12 col-sm-6 col-md-4 col-lg-3" key={idx} style={{ flexGrow: idx === 6 ? 1 : 0 }}>
            <div className="glass-card p-4 animate-pulse h-100">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="skeleton rounded" style={{ width: '40%', height: '14px' }}></div>
                <div className="skeleton rounded-circle" style={{ width: '32px', height: '32px' }}></div>
              </div>
              <div className="skeleton rounded mb-2" style={{ width: '60%', height: '32px' }}></div>
              <div className="skeleton rounded" style={{ width: '80%', height: '12px' }}></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="row g-3">
      {cards.map((card, idx) => (
        // For the 7th card, let it expand or behave nicely in the grid
        <div className="col-12 col-sm-6 col-md-4 col-lg-3" key={idx} style={{ flexGrow: idx === 6 ? 1 : 0 }}>
          <div 
            className="glass-card p-4 h-100 d-flex flex-column justify-content-between position-relative overflow-hidden cursor-default transition-all duration-300"
            style={{
              borderColor: card.border,
              borderWidth: '1px',
              borderStyle: 'solid',
              transform: 'translateY(0px)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0px)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {/* Soft decorative gradient glow behind the icon */}
            <div 
              className="position-absolute"
              style={{
                top: '-20px',
                right: '-20px',
                width: '80px',
                height: '80px',
                background: card.gradient,
                opacity: 0.15,
                filter: 'blur(20px)',
                borderRadius: '50%'
              }}
            ></div>

            <div>
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="text-secondary small fw-semibold uppercase">{card.title}</span>
                <span 
                  className="d-flex align-items-center justify-content-center rounded-3 fs-5"
                  style={{
                    width: '36px',
                    height: '36px',
                    background: card.gradient,
                    WebkitBackgroundClip: 'border-box',
                    color: '#ffffff'
                  }}
                >
                  <i className={`bi ${card.icon}`}></i>
                </span>
              </div>
              <h2 className="brand-font fw-bold mb-1" style={{ color: card.valueColor || '#ffffff' }}>
                {card.value !== undefined ? card.value : '...'}
              </h2>
            </div>
            <span className="text-secondary small mt-2 d-block" style={{ fontSize: '11px' }}>{card.description}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default DashboardCards;
