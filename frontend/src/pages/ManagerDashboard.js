import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  CheckCircle, 
  DollarSign, 
  Clock,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import useExpenseStore from '../store/expenseStore';
import useUserStore from '../store/userStore';
import toast from 'react-hot-toast';

const ManagerDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [filters, setFilters] = useState({});
  
  const { 
    expenses, 
    analytics, 
    pendingApprovals,
    fetchExpenses, 
    fetchAnalytics, 
    fetchPendingApprovals,
    approveExpense,
    isLoading: expenseLoading 
  } = useExpenseStore();
  
  const { 
    subordinates, 
    fetchSubordinates,
    isLoading: userLoading 
  } = useUserStore();

  useEffect(() => {
    loadData();
  }, [activeTab, filters]);

  const loadData = async () => {
    if (activeTab === 'dashboard') {
      await Promise.all([
        fetchAnalytics(filters),
        fetchSubordinates()
      ]);
    } else if (activeTab === 'expenses') {
      await fetchExpenses(filters);
    } else if (activeTab === 'approvals') {
      await fetchPendingApprovals();
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleApproval = async (expenseId, action, comments = '') => {
    const result = await approveExpense(expenseId, action, comments);
    if (result.success) {
      toast.success(`Expense ${action === 'approve' ? 'approved' : 'rejected'} successfully`);
      setShowApprovalModal(false);
      loadData();
    } else {
      toast.error(result.error);
    }
  };

  const handleExpenseClick = (expense) => {
    setSelectedExpense(expense);
    setShowApprovalModal(true);
  };

  const pendingApprovalColumns = [
    {
      key: 'employee_name',
      title: 'Employee',
      sortable: true,
    },
    {
      key: 'description',
      title: 'Description',
      sortable: true,
    },
    {
      key: 'amount',
      title: 'Amount',
      sortable: true,
      render: (amount, expense) => (
        <span>
          {expense.original_currency} {amount}
          {expense.converted_amount && expense.converted_amount !== amount && (
            <span className="text-gray-500 text-xs ml-1">
              (≈ {expense.converted_amount})
            </span>
          )}
        </span>
      ),
    },
    {
      key: 'category',
      title: 'Category',
      render: (category) => (
        <span className="capitalize text-sm">
          {category.toLowerCase().replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'date',
      title: 'Date',
      sortable: true,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, expense) => (
        <div className="flex space-x-2">
          <button
            onClick={() => handleExpenseClick(expense)}
            className="text-primary-600 hover:text-primary-900 text-sm"
          >
            Review
          </button>
        </div>
      ),
    },
  ];

  const teamExpenseColumns = [
    {
      key: 'employee_name',
      title: 'Employee',
      sortable: true,
    },
    {
      key: 'total_submitted',
      title: 'Submitted',
      render: (count) => <span className="font-medium">{count}</span>,
    },
    {
      key: 'total_approved',
      title: 'Approved',
      render: (count) => <span className="text-green-600 font-medium">{count}</span>,
    },
    {
      key: 'total_pending',
      title: 'Pending',
      render: (count) => <span className="text-yellow-600 font-medium">{count}</span>,
    },
    {
      key: 'last_expense_date',
      title: 'Last Expense',
      render: (date) => date ? new Date(date).toLocaleDateString() : 'Never',
    },
  ];

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Team Members
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {subordinates.length}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Total Submitted
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {analytics?.summary?.total_submitted || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Pending Approvals
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {pendingApprovals.length}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Total Amount
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  ${analytics?.summary?.total_amount || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Pending Approvals */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Pending Approvals</h3>
        <DataTable
          data={pendingApprovals.slice(0, 5)}
          columns={pendingApprovalColumns}
          isLoading={expenseLoading}
          emptyMessage="No pending approvals"
        />
      </div>
    </div>
  );

  const renderApprovals = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Pending Approvals</h2>
        <div className="text-sm text-gray-500">
          {pendingApprovals.length} pending approval{pendingApprovals.length !== 1 ? 's' : ''}
        </div>
      </div>

      <DataTable
        data={pendingApprovals}
        columns={pendingApprovalColumns}
        isLoading={expenseLoading}
        onRowClick={handleExpenseClick}
        emptyMessage="No pending approvals"
      />
    </div>
  );

  const renderTeam = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Team Overview</h2>
        <div className="text-sm text-gray-500">
          {subordinates.length} team member{subordinates.length !== 1 ? 's' : ''}
        </div>
      </div>

      <DataTable
        data={subordinates}
        columns={teamExpenseColumns}
        isLoading={userLoading}
        emptyMessage="No team members found"
      />
    </div>
  );

  const renderExpenses = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Team Expenses</h2>
      </div>

      <DataTable
        data={expenses}
        columns={pendingApprovalColumns}
        isLoading={expenseLoading}
        onRowClick={handleExpenseClick}
        emptyMessage="No expenses found"
      />
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'approvals':
        return renderApprovals();
      case 'team':
        return renderTeam();
      case 'expenses':
        return renderExpenses();
      default:
        return renderDashboard();
    }
  };

  return (
    <Layout title="Manager Dashboard" activeTab={activeTab}>
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'dashboard', name: 'Dashboard' },
              { id: 'approvals', name: 'Approvals' },
              { id: 'team', name: 'Team' },
              { id: 'expenses', name: 'Expenses' },
              { id: 'analytics', name: 'Analytics' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {renderContent()}
      </div>

      {/* Approval Modal */}
      <Modal
        isOpen={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
        title="Review Expense"
        size="lg"
      >
        {selectedExpense && (
          <ExpenseApprovalForm
            expense={selectedExpense}
            onApprove={handleApproval}
            onClose={() => setShowApprovalModal(false)}
          />
        )}
      </Modal>
    </Layout>
  );
};

// Expense Approval Form Component
const ExpenseApprovalForm = ({ expense, onApprove, onClose }) => {
  const [comments, setComments] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleApprove = async (action) => {
    setIsLoading(true);
    await onApprove(expense.id, action, comments);
    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Expense Details */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-3">Expense Details</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Employee:</span>
            <span className="ml-2 font-medium">{expense.employee_name}</span>
          </div>
          <div>
            <span className="text-gray-500">Amount:</span>
            <span className="ml-2 font-medium">
              {expense.original_currency} {expense.amount}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Category:</span>
            <span className="ml-2 font-medium capitalize">
              {expense.category.toLowerCase().replace('_', ' ')}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Date:</span>
            <span className="ml-2 font-medium">
              {new Date(expense.date).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="mt-3">
          <span className="text-gray-500">Description:</span>
          <p className="mt-1 text-sm">{expense.description}</p>
        </div>
      </div>

      {/* Comments */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Comments (Optional)
        </label>
        <textarea
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          rows={3}
          className="input"
          placeholder="Add your comments..."
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-3">
        <button
          onClick={onClose}
          className="btn btn-secondary"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          onClick={() => handleApprove('reject')}
          disabled={isLoading}
          className="btn btn-danger flex items-center space-x-2"
        >
          <ThumbsDown className="h-4 w-4" />
          <span>Reject</span>
        </button>
        <button
          onClick={() => handleApprove('approve')}
          disabled={isLoading}
          className="btn btn-success flex items-center space-x-2"
        >
          <ThumbsUp className="h-4 w-4" />
          <span>Approve</span>
        </button>
      </div>
    </div>
  );
};

export default ManagerDashboard;
