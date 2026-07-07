import React from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement,
  Filler
} from 'chart.js';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ArcElement,
  Filler
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: '#94a3b8',
        font: {
          family: 'Outfit, Inter, system-ui',
          size: 11
        }
      }
    },
    tooltip: {
      backgroundColor: 'rgba(15, 15, 25, 0.95)',
      titleColor: '#ffffff',
      bodyColor: '#cbd5e1',
      borderColor: 'rgba(255, 255, 255, 0.08)',
      borderWidth: 1,
      padding: 12,
      cornerRadius: 8,
      boxPadding: 4,
      titleFont: {
        family: 'Outfit, system-ui',
        weight: 'bold'
      },
      bodyFont: {
        family: 'Inter, system-ui'
      }
    }
  },
  scales: {
    x: {
      grid: {
        color: 'rgba(255, 255, 255, 0.05)',
        drawBorder: false
      },
      ticks: {
        color: '#64748b',
        font: {
          family: 'Inter, system-ui',
          size: 10
        }
      }
    },
    y: {
      grid: {
        color: 'rgba(255, 255, 255, 0.05)',
        drawBorder: false
      },
      ticks: {
        color: '#64748b',
        font: {
          family: 'Inter, system-ui',
          size: 10
        },
        precision: 0
      }
    }
  }
};

export function WorkloadChart({ data, loading }) {
  if (loading) return <div className="skeleton rounded" style={{ height: '300px' }}></div>;
  if (!data || data.length === 0) return <EmptyState label="No workload data available." />;

  const chartData = {
    labels: data.map(item => item.facultyName),
    datasets: [
      {
        label: 'Assigned Duties',
        data: data.map(item => item.duties),
        backgroundColor: 'rgba(52, 152, 219, 0.65)',
        borderColor: '#3498db',
        borderWidth: 1,
        borderRadius: 6,
        hoverBackgroundColor: 'rgba(52, 152, 219, 0.85)'
      }
    ]
  };

  const options = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      legend: { display: false }
    }
  };

  return (
    <div style={{ height: '300px', position: 'relative' }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}

export function DepartmentChart({ data, loading }) {
  if (loading) return <div className="skeleton rounded" style={{ height: '300px' }}></div>;
  if (!data || data.length === 0) return <EmptyState label="No department duties recorded." />;

  const chartData = {
    labels: data.map(item => item.department),
    datasets: [
      {
        data: data.map(item => item.count),
        backgroundColor: [
          'rgba(155, 89, 182, 0.7)',
          'rgba(26, 188, 156, 0.7)',
          'rgba(230, 126, 34, 0.7)',
          'rgba(52, 152, 219, 0.7)',
          'rgba(241, 196, 15, 0.7)'
        ],
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1.5,
        hoverOffset: 6
      }
    ]
  };

  const options = {
    ...chartOptions,
    scales: {
      x: { display: false },
      y: { display: false }
    },
    plugins: {
      ...chartOptions.plugins,
      legend: {
        ...chartOptions.plugins.legend,
        position: 'right'
      }
    }
  };

  return (
    <div style={{ height: '300px', position: 'relative' }}>
      <Doughnut data={chartData} options={options} />
    </div>
  );
}

export function MonthlyStatsChart({ data, loading }) {
  if (loading) return <div className="skeleton rounded" style={{ height: '300px' }}></div>;
  if (!data || data.length === 0) return <EmptyState label="No exam statistics recorded." />;

  const chartData = {
    labels: data.map(item => item.label),
    datasets: [
      {
        label: 'Exams Conducted',
        data: data.map(item => item.count),
        borderColor: '#9b59b6',
        backgroundColor: 'rgba(155, 89, 182, 0.15)',
        borderWidth: 2,
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#9b59b6',
        pointBorderColor: '#ffffff',
        pointHoverRadius: 6
      }
    ]
  };

  const options = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      legend: { display: false }
    }
  };

  return (
    <div style={{ height: '300px', position: 'relative' }}>
      <Line data={chartData} options={options} />
    </div>
  );
}

export function ConflictTrendChart({ data, loading }) {
  if (loading) return <div className="skeleton rounded" style={{ height: '300px' }}></div>;
  if (!data || data.length === 0) return <EmptyState label="No conflicts logged over time." />;

  const chartData = {
    labels: data.map(item => {
      // Formatted date string
      const d = new Date(item.date);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }),
    datasets: [
      {
        label: 'Active Conflicts count',
        data: data.map(item => item.conflictsCount),
        borderColor: '#e74c3c',
        backgroundColor: 'rgba(231, 76, 60, 0.15)',
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: '#e74c3c',
        pointBorderColor: '#ffffff',
        pointHoverRadius: 6
      }
    ]
  };

  const options = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      legend: { display: false }
    }
  };

  return (
    <div style={{ height: '300px', position: 'relative' }}>
      <Line data={chartData} options={options} />
    </div>
  );
}

function EmptyState({ label }) {
  return (
    <div 
      className="d-flex flex-column align-items-center justify-content-center border border-secondary border-opacity-10 rounded-4"
      style={{ height: '300px', background: 'rgba(255, 255, 255, 0.01)' }}
    >
      <i className="bi bi-bar-chart text-secondary opacity-30 fs-1 mb-2"></i>
      <span className="text-secondary small">{label}</span>
    </div>
  );
}
