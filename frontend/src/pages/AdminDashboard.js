import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Users, 
  FileText, 
  CheckCircle, 
  DollarSign, 
  TrendingUp,
  Plus,
  Download,
  Filter
} from 'lucide-react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import useExpenseStore from '../store/expenseStore';
import useUserStore from '../store/userStore';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showUserModal, setShowUserModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [filters, setFilters] = useState({});
  
  const { 
    expenses, 
    analytics, 
    fetchExpenses, 
    fetchAnalytics, 
    isLoading: expenseLoading 
  } = useExpenseStore();
  
  const { 
    users, 
    fetchUsers, 
    createUser, 
    assignRole, 
    assignManager,
    isLoading: userLoading 
  } = useUserStore();

  useEffect(() => {
    loadData();
  }, [activeTab, filters]);

  const loadData = async () => {
    if (activeTab === 'dashboard') {
      await fetchAnalytics(filters);
    } else if (activeTab === 'users') {
      await fetchUsers();
    } else if (activeTab === 'expenses') {
      await fetchExpenses(filters);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleCreateUser = async (userData) => {
    const result = await createUser(userData);
    if (result.success) {
      toast.success('User created successfully');
      setShowUserModal(false);
      loadData();
    } else {
      toast.error(result.error);
    }
  };

  const handleAssignRole = async (userId, role) => {
    const result = await assignRole(userId, role);
    if (result.success) {
      toast.success('Role assigned successfully');
      loadData();
    } else {
      toast.error(result.error);
    }
  };

  const handleAssignManager = async (userId, managerId) => {
    const result = await assignManager(userId, managerId);
    if (result.success) {
      toast.success('Manager assigned successfully');
      loadData();
    } else {
      toast.error(result.error);
    }
  };

  const handleExpenseClick = (expense) => {
    setSelectedExpense(expense);
    setShowExpenseModal(true);
  };

  const userColumns = [
    {
      key: 'full_name',
      title: 'Name',
      sortable: true,
    },
    {
      key: 'email',
      title: 'Email',
      sortable: true,
    },
    {
      key: 'role',
      title: 'Role',
      render: (role) => (
        <span className="capitalize px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
          {role.toLowerCase()}
        </span>
      ),
    },
    {
      key: 'manager_name',
      title: 'Manager',
      render: (managerName) => managerName || 'No Manager',
    },
    {
      key: 'is_active',
      title: 'Status',
      render: (isActive) => (
        <span className={`px-2 py-1 rounded-full text-xs ${
          isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, user) => (
        <div className="flex space-x-2">
          <select
            value={user.role}
            onChange={(e) => handleAssignRole(user.id, e.target.value)}
            className="text-xs border rounded px-2 py-1"
          >
            <option value="EMPLOYEE">Employee</option>
            <option value="MANAGER">Manager</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      ),
    },
  ];

  const expenseColumns = [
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
      key: 'status',
      title: 'Status',
      render: (status) => <StatusBadge status={status} />,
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
        <button
          onClick={() => handleExpenseClick(expense)}
          className="text-primary-600 hover:text-primary-900 text-sm"
        >
          View Details
        </button>
      ),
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
                  Total Users
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {analytics?.summary?.total_users || 0}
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
                  Total Expenses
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
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Approved
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {analytics?.summary?.total_approved || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-yellow-600" />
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Expenses by Category</h3>
          <div className="space-y-2">
            {analytics?.category_breakdown?.map((category) => (
              <div key={category.category} className="flex justify-between items-center">
                <span className="capitalize text-sm">
                  {category.category.toLowerCase().replace('_', ' ')}
                </span>
                <span className="font-medium">${category.total_amount}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Top Spenders</h3>
          <div className="space-y-2">
            {analytics?.top_spenders?.map((spender, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm">
                  {spender.employee__first_name} {spender.employee__last_name}
                </span>
                <span className="font-medium">${spender.total_amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
        <button
          onClick={() => setShowUserModal(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add User</span>
        </button>
      </div>

      <DataTable
        data={users}
        columns={userColumns}
        isLoading={userLoading}
        emptyMessage="No users found"
      />
    </div>
  );

  const renderExpenses = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Expense Management</h2>
        <div className="flex space-x-2">
          <button className="btn btn-secondary flex items-center space-x-2">
            <Filter className="h-4 w-4" />
            <span>Filter</span>
          </button>
          <button className="btn btn-secondary flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      <DataTable
        data={expenses}
        columns={expenseColumns}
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
      case 'users':
        return renderUsers();
      case 'expenses':
        return renderExpenses();
      default:
        return renderDashboard();
    }
  };

  return (
    <Layout title="Admin Dashboard" activeTab={activeTab}>
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'dashboard', name: 'Dashboard' },
              { id: 'users', name: 'Users' },
              { id: 'expenses', name: 'Expenses' },
              { id: 'approvals', name: 'Approvals' },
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

      {/* User Modal */}
      <Modal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        title="Add New User"
        size="lg"
      >
        <UserForm onSubmit={handleCreateUser} />
      </Modal>

      {/* Expense Details Modal */}
      <Modal
        isOpen={showExpenseModal}
        onClose={() => setShowExpenseModal(false)}
        title="Expense Details"
        size="lg"
      >
        {selectedExpense && <ExpenseDetails expense={selectedExpense} />}
      </Modal>
    </Layout>
  );
};

// User Form Component
const UserForm = ({ onSubmit }) => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [isLoading, setIsLoading] = useState(false);

  const handleFormSubmit = async (data) => {
    setIsLoading(true);
    await onSubmit(data);
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">First Name</label>
          <input
            {...register('first_name', { required: 'First name is required' })}
            className="input"
            placeholder="John"
          />
          {errors.first_name && (
            <p className="text-red-600 text-sm">{errors.first_name.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Last Name</label>
          <input
            {...register('last_name', { required: 'Last name is required' })}
            className="input"
            placeholder="Doe"
          />
          {errors.last_name && (
            <p className="text-red-600 text-sm">{errors.last_name.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Email</label>
        <input
          {...register('email', { 
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address'
            }
          })}
          type="email"
          className="input"
          placeholder="john@example.com"
        />
        {errors.email && (
          <p className="text-red-600 text-sm">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Role</label>
        <select
          {...register('role', { required: 'Role is required' })}
          className="input"
        >
          <option value="EMPLOYEE">Employee</option>
          <option value="MANAGER">Manager</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Phone</label>
        <input
          {...register('phone')}
          type="tel"
          className="input"
          placeholder="+1 (555) 123-4567"
        />
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setShowUserModal(false)}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="btn btn-primary"
        >
          {isLoading ? <LoadingSpinner size="sm" /> : 'Create User'}
        </button>
      </div>
    </form>
  );
};

// Expense Details Component
const ExpenseDetails = ({ expense }) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Employee</label>
          <p className="text-sm text-gray-900">{expense.employee_name}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Amount</label>
          <p className="text-sm text-gray-900">
            {expense.original_currency} {expense.amount}
          </p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <p className="text-sm text-gray-900">{expense.description}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Category</label>
          <p className="text-sm text-gray-900 capitalize">
            {expense.category.toLowerCase().replace('_', ' ')}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Status</label>
          <StatusBadge status={expense.status} />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Date</label>
        <p className="text-sm text-gray-900">
          {new Date(expense.date).toLocaleDateString()}
        </p>
      </div>

      {expense.remark && (
        <div>
          <label className="block text-sm font-medium text-gray-700">Remark</label>
          <p className="text-sm text-gray-900">{expense.remark}</p>
        </div>
      )}

      {expense.approval_history && expense.approval_history.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700">Approval History</label>
          <div className="space-y-2">
            {expense.approval_history.map((approval, index) => (
              <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="text-sm">{approval.approver.name}</span>
                <StatusBadge status={approval.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
