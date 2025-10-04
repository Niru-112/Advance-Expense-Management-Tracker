import React from 'react';
import clsx from 'clsx';

const StatusBadge = ({ status, className = '' }) => {
  const getStatusClasses = (status) => {
    switch (status) {
      case 'DRAFT':
        return 'status-badge status-draft';
      case 'SUBMITTED':
        return 'status-badge status-submitted';
      case 'PENDING_APPROVAL':
        return 'status-badge status-pending';
      case 'APPROVED':
        return 'status-badge status-approved';
      case 'REJECTED':
        return 'status-badge status-rejected';
      case 'PAID':
        return 'status-badge status-paid';
      default:
        return 'status-badge status-draft';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'DRAFT':
        return 'Draft';
      case 'SUBMITTED':
        return 'Submitted';
      case 'PENDING_APPROVAL':
        return 'Pending';
      case 'APPROVED':
        return 'Approved';
      case 'REJECTED':
        return 'Rejected';
      case 'PAID':
        return 'Paid';
      default:
        return status;
    }
  };

  return (
    <span className={clsx(getStatusClasses(status), className)}>
      {getStatusText(status)}
    </span>
  );
};

export default StatusBadge;
