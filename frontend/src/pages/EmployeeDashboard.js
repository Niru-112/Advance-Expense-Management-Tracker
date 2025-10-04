import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { 
  FileText, 
  Plus, 
  Upload, 
  Camera,
  DollarSign,
  CheckCircle,
  Clock,
  Eye
} from 'lucide-react';
import Layout from '../components/Layout';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import useExpenseStore from '../store/expenseStore';
import toast from 'react-hot-toast';

const EmployeeDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [filters, setFilters] = useState({});
  
  const { 
    expenses, 
    analytics, 
    fetchExpenses, 
    fetchAnalytics, 
    createExpense,
    submitExpense,
    processOCR,
    isLoading: expenseLoading 
  } = useExpenseStore();

  useEffect(() => {
    loadData();
  }, [activeTab, filters]);

  const loadData = async () => {
    if (activeTab === 'dashboard') {
      await fetchAnalytics(filters);
    } else if (activeTab === 'expenses') {
      await fetchExpenses(filters);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleCreateExpense = async (expenseData) => {
    const result = await createExpense(expenseData);
    if (result.success) {
      toast.success('Expense created successfully');
      setShowExpenseModal(false);
      loadData();
    } else {
      toast.error(result.error);
    }
  };

  const handleSubmitExpense = async (expenseId) => {
    const result = await submitExpense(expenseId);
    if (result.success) {
      toast.success('Expense submitted for approval');
      loadData();
    } else {
      toast.error(result.error);
    }
  };

  const handleExpenseClick = (expense) => {
    setSelectedExpense(expense);
    setShowDetailsModal(true);
  };

  const expenseColumns = [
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
        <div className="flex space-x-2">
          <button
            onClick={() => handleExpenseClick(expense)}
            className="text-primary-600 hover:text-primary-900 text-sm"
          >
            <Eye className="h-4 w-4" />
          </button>
          {expense.status === 'DRAFT' && (
            <button
              onClick={() => handleSubmitExpense(expense.id)}
              className="text-green-600 hover:text-green-900 text-sm"
            >
              Submit
            </button>
          )}
        </div>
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
              <FileText className="h-8 w-8 text-primary-600" />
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
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  Pending
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {analytics?.summary?.total_pending || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-blue-600" />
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

      {/* Recent Expenses */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-gray-900">Recent Expenses</h3>
          <button
            onClick={() => setShowExpenseModal(true)}
            className="btn btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>New Expense</span>
          </button>
        </div>
        <DataTable
          data={expenses.slice(0, 5)}
          columns={expenseColumns}
          isLoading={expenseLoading}
          onRowClick={handleExpenseClick}
          emptyMessage="No expenses found"
        />
      </div>
    </div>
  );

  const renderExpenses = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">My Expenses</h2>
        <button
          onClick={() => setShowExpenseModal(true)}
          className="btn btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>New Expense</span>
        </button>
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

  const renderSubmit = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Submit New Expense</h2>
      </div>

      <ExpenseForm onSubmit={handleCreateExpense} />
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'expenses':
        return renderExpenses();
      case 'submit':
        return renderSubmit();
      default:
        return renderDashboard();
    }
  };

  return (
    <Layout title="Employee Dashboard" activeTab={activeTab}>
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'dashboard', name: 'Dashboard' },
              { id: 'expenses', name: 'My Expenses' },
              { id: 'submit', name: 'Submit Expense' },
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

      {/* Expense Form Modal */}
      <Modal
        isOpen={showExpenseModal}
        onClose={() => setShowExpenseModal(false)}
        title="Create New Expense"
        size="lg"
      >
        <ExpenseForm onSubmit={handleCreateExpense} />
      </Modal>

      {/* Expense Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Expense Details"
        size="lg"
      >
        {selectedExpense && <ExpenseDetails expense={selectedExpense} />}
      </Modal>
    </Layout>
  );
};

// Expense Form Component
const ExpenseForm = ({ onSubmit }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState(null);
  const [file, setFile] = useState(null);
  
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  const { processOCR } = useExpenseStore();

  const handleFileUpload = async (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setIsLoading(true);
      
      const result = await processOCR(selectedFile);
      if (result.success) {
        setOcrResult(result.data);
        // Auto-fill form with OCR results
        if (result.data.amount) setValue('amount', result.data.amount);
        if (result.data.description) setValue('description', result.data.description);
        if (result.data.date) setValue('date', result.data.date);
        if (result.data.category) setValue('category', result.data.category);
        
        toast.success('Receipt processed successfully!');
      } else {
        toast.error('OCR processing failed');
      }
      setIsLoading(false);
    }
  };

  const handleFormSubmit = async (data) => {
    setIsLoading(true);
    await onSubmit(data);
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* File Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Receipt Upload (Optional)
        </label>
        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-gray-400 transition-colors">
          <div className="space-y-1 text-center">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div className="flex text-sm text-gray-600">
              <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                <span>Upload a file</span>
                <input
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  className="sr-only"
                  accept="image/*"
                  onChange={handleFileUpload}
                />
              </label>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-gray-500">PNG, JPG, PDF up to 10MB</p>
          </div>
        </div>
        {file && (
          <p className="mt-2 text-sm text-green-600">
            File uploaded: {file.name}
          </p>
        )}
        {isLoading && (
          <div className="mt-2 flex items-center text-sm text-gray-500">
            <LoadingSpinner size="sm" className="mr-2" />
            Processing receipt...
          </div>
        )}
      </div>

      {/* OCR Results */}
      {ocrResult && (
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-2">Auto-filled from receipt:</h4>
          <div className="text-sm text-blue-800">
            {ocrResult.amount && <p>Amount: {ocrResult.amount}</p>}
            {ocrResult.description && <p>Description: {ocrResult.description}</p>}
            {ocrResult.date && <p>Date: {ocrResult.date}</p>}
            {ocrResult.category && <p>Category: {ocrResult.category}</p>}
          </div>
        </div>
      )}

      {/* Form Fields */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Amount *</label>
          <input
            {...register('amount', { 
              required: 'Amount is required',
              min: { value: 0.01, message: 'Amount must be greater than 0' }
            })}
            type="number"
            step="0.01"
            className="input"
            placeholder="0.00"
          />
          {errors.amount && (
            <p className="text-red-600 text-sm">{errors.amount.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Currency</label>
          <select
            {...register('original_currency')}
            className="input"
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="INR">INR</option>
            <option value="CAD">CAD</option>
            <option value="AUD">AUD</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Description *</label>
        <textarea
          {...register('description', { required: 'Description is required' })}
          rows={3}
          className="input"
          placeholder="Enter expense description..."
        />
        {errors.description && (
          <p className="text-red-600 text-sm">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Category *</label>
          <select
            {...register('category', { required: 'Category is required' })}
            className="input"
          >
            <option value="">Select category</option>
            <option value="TRAVEL">Travel</option>
            <option value="MEALS">Meals</option>
            <option value="ACCOMMODATION">Accommodation</option>
            <option value="TRANSPORT">Transport</option>
            <option value="OFFICE_SUPPLIES">Office Supplies</option>
            <option value="ENTERTAINMENT">Entertainment</option>
            <option value="TRAINING">Training</option>
            <option value="OTHER">Other</option>
          </select>
          {errors.category && (
            <p className="text-red-600 text-sm">{errors.category.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Date *</label>
          <input
            {...register('date', { required: 'Date is required' })}
            type="date"
            className="input"
          />
          {errors.date && (
            <p className="text-red-600 text-sm">{errors.date.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Paid By</label>
        <select
          {...register('paid_by')}
          className="input"
        >
          <option value="CASH">Cash</option>
          <option value="CREDIT_CARD">Credit Card</option>
          <option value="DEBIT_CARD">Debit Card</option>
          <option value="BANK_TRANSFER">Bank Transfer</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Remark</label>
        <textarea
          {...register('remark')}
          rows={2}
          className="input"
          placeholder="Additional notes..."
        />
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setShowExpenseModal && setShowExpenseModal(false)}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="btn btn-primary"
        >
          {isLoading ? <LoadingSpinner size="sm" /> : 'Create Expense'}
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
          <label className="block text-sm font-medium text-gray-700">Amount</label>
          <p className="text-sm text-gray-900">
            {expense.original_currency} {expense.amount}
            {expense.converted_amount && expense.converted_amount !== expense.amount && (
              <span className="text-gray-500 ml-1">
                (≈ {expense.converted_amount})
              </span>
            )}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Status</label>
          <StatusBadge status={expense.status} />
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
          <label className="block text-sm font-medium text-gray-700">Date</label>
          <p className="text-sm text-gray-900">
            {new Date(expense.date).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Paid By</label>
          <p className="text-sm text-gray-900 capitalize">
            {expense.paid_by.toLowerCase().replace('_', ' ')}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Created</label>
          <p className="text-sm text-gray-900">
            {new Date(expense.created_at).toLocaleDateString()}
          </p>
        </div>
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
                <div>
                  <span className="text-sm font-medium">{approval.approver.name}</span>
                  <span className="text-xs text-gray-500 ml-2">
                    Step {approval.step}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <StatusBadge status={approval.status} />
                  <span className="text-xs text-gray-500">
                    {new Date(approval.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
