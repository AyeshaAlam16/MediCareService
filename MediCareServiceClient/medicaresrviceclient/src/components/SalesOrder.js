import React, { useState, useEffect, useMemo } from 'react';
import { 
  getSalesOrders, 
  createSalesOrder, 
  updateSalesOrder, 
  deleteSalesOrder, 
  getItems 
} from '../services/api';

/**
 * Sales Order Management Component
 * 
 * Implements full CRUD operations for Sales Orders and their nested Sales Order List items
 * on a single, rich master-detail interface.
 */
export default function SalesOrder({ addToast: propAddToast }) {
  // Toast helper (dispatched globally or passed as prop, using fallback alert)
  const addToast = (msg, type = 'info') => {
    if (propAddToast) {
      propAddToast(msg, type);
    } else {
      console.log(`[Toast ${type}]: ${msg}`);
      // Dispatch custom event to notify parent App toast system if loaded
      const event = new CustomEvent('app-toast', { detail: { message: msg, type } });
      window.dispatchEvent(event);
    }
  };

  // State lists
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Form toggles
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Delete modal state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);

  // Master-Detail Form State
  const [formData, setFormData] = useState({
    salesOrderNo: '',
    customerId: '',
    salesOrderDate: '',
    totalRecievedAmount: '0',
    statusCode: 1, // 1 = Pending, 2 = Processing, 3 = Fulfilled, 4 = Cancelled
    salesOrderLists: []
  });

  const [formErrors, setFormErrors] = useState({});

  // Fetch initial data
  useEffect(() => {
    loadData();
    // Listen for toasts from inside this component to bridge to App
    const handleBridgeToast = (e) => {
      // Find the Toast System inside App.js and trigger it if applicable
      // But in React we can also rely on general state if passed down. 
      // For standalone robustness, we alert if there's no listener.
    };
    window.addEventListener('app-toast-listener', handleBridgeToast);
    return () => window.removeEventListener('app-toast-listener', handleBridgeToast);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const ordersData = await getSalesOrders();
      const itemsData = await getItems();
      setOrders(ordersData);
      setItems(itemsData);
    } catch (error) {
      addToast(error.message || 'Failed to load Sales Orders or Items.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Calculate order totals in real-time in the client form
  const computedFormTotals = useMemo(() => {
    let totalAmount = 0;
    let totalDiscount = 0;
    let totalTax = 0;
    let totalPayable = 0;

    formData.salesOrderLists.forEach(line => {
      const qty = parseInt(line.quantity) || 0;
      const price = parseFloat(line.price) || 0;
      const disc = parseFloat(line.discount) || 0;
      const tax = parseFloat(line.tax) || 0;

      const lineTotal = qty * price;
      const linePayable = lineTotal - disc + tax;

      totalAmount += lineTotal;
      totalDiscount += disc;
      totalTax += tax;
      totalPayable += linePayable;
    });

    const received = parseFloat(formData.totalRecievedAmount) || 0;
    const due = totalPayable - received;

    return {
      totalAmount,
      totalDiscount,
      totalTax,
      totalPayable,
      due
    };
  }, [formData]);

  // General dashboard metrics
  const dashboardMetrics = useMemo(() => {
    const totalCount = orders.length;
    const pendingCount = orders.filter(o => o.statusCode === 1 || o.statusCode === 2).length;
    const grossValue = orders.reduce((sum, o) => sum + (o.totalPayableAmount || 0), 0);
    const dueValue = orders.reduce((sum, o) => sum + (o.totalDueAmount || 0), 0);

    return {
      totalCount,
      pendingCount,
      grossValue,
      dueValue
    };
  }, [orders]);

  // Filtered orders list
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = 
        order.salesOrderNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (order.customerId && order.customerId.toString().includes(searchQuery));
      
      const matchesStatus = statusFilter === '' || order.statusCode?.toString() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  // Form Operations
  const openCreateForm = () => {
    setFormData({
      salesOrderNo: 'SO-' + Math.floor(10000 + Math.random() * 90000),
      customerId: '100', // Default customer ID
      salesOrderDate: new Date().toISOString().substring(0, 10),
      totalRecievedAmount: '0',
      statusCode: 1,
      salesOrderLists: [
        { itemId: '', quantity: 1, price: 0, discount: 0, tax: 0, quantityInPieces: 0, quantityInCtn: 0, quantityInPack: 0 }
      ]
    });
    setFormErrors({});
    setIsEditMode(false);
    setIsFormOpen(true);
  };

  const openEditForm = (order) => {
    setSelectedOrderId(order.id);
    setFormData({
      salesOrderNo: order.salesOrderNo,
      customerId: order.customerId?.toString() || '',
      salesOrderDate: order.salesOrderDate ? order.salesOrderDate.substring(0, 10) : '',
      totalRecievedAmount: order.totalRecievedAmount?.toString() || '0',
      statusCode: order.statusCode || 1,
      salesOrderLists: order.salesOrderLists.map(line => ({
        id: line.id,
        itemId: line.itemId,
        quantity: line.quantity || 1,
        price: line.price || 0,
        discount: line.discount || 0,
        tax: line.tax || 0,
        quantityInPieces: line.quantityInPieces || 0,
        quantityInCtn: line.quantityInCtn || 0,
        quantityInPack: line.quantityInPack || 0
      }))
    });
    setFormErrors({});
    setIsEditMode(true);
    setIsFormOpen(true);
  };

  const handleMasterChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLineChange = (index, field, value) => {
    const updatedLines = [...formData.salesOrderLists];
    
    if (field === 'itemId') {
      updatedLines[index][field] = parseInt(value) || '';
    } else if (field === 'quantity') {
      updatedLines[index][field] = parseInt(value) || 0;
    } else {
      updatedLines[index][field] = parseFloat(value) || 0;
    }

    setFormData(prev => ({
      ...prev,
      salesOrderLists: updatedLines
    }));
  };

  const addLineRow = () => {
    setFormData(prev => ({
      ...prev,
      salesOrderLists: [
        ...prev.salesOrderLists,
        { itemId: '', quantity: 1, price: 0, discount: 0, tax: 0, quantityInPieces: 0, quantityInCtn: 0, quantityInPack: 0 }
      ]
    }));
  };

  const removeLineRow = (index) => {
    if (formData.salesOrderLists.length === 1) {
      addToast('A sales order must have at least one line item.', 'error');
      return;
    }
    const updatedLines = formData.salesOrderLists.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      salesOrderLists: updatedLines
    }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.salesOrderNo.trim()) {
      errors.salesOrderNo = 'Order Number is required';
    }
    if (!formData.customerId || isNaN(parseInt(formData.customerId))) {
      errors.customerId = 'Valid Customer ID is required';
    }
    if (!formData.salesOrderDate) {
      errors.salesOrderDate = 'Order Date is required';
    }

    const lineErrors = [];
    formData.salesOrderLists.forEach((line, index) => {
      if (!line.itemId) {
        lineErrors[index] = 'Item selection is required';
      } else if (line.quantity <= 0) {
        lineErrors[index] = 'Qty must be > 0';
      }
    });

    if (lineErrors.length > 0) {
      errors.lines = lineErrors;
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      addToast('Please correct form errors before saving.', 'error');
      return;
    }

    setSubmitLoading(true);
    try {
      const payload = {
        salesOrderNo: formData.salesOrderNo,
        customerId: parseInt(formData.customerId),
        salesOrderDate: new Date(formData.salesOrderDate).toISOString(),
        totalRecievedAmount: parseFloat(formData.totalRecievedAmount) || 0,
        statusCode: parseInt(formData.statusCode),
        salesOrderLists: formData.salesOrderLists.map(line => ({
          itemId: parseInt(line.itemId),
          quantity: parseInt(line.quantity),
          price: parseFloat(line.price),
          discount: parseFloat(line.discount),
          tax: parseFloat(line.tax),
          quantityInPieces: parseFloat(line.quantityInPieces) || 0,
          quantityInCtn: parseFloat(line.quantityInCtn) || 0,
          quantityInPack: parseFloat(line.quantityInPack) || 0
        }))
      };

      if (isEditMode) {
        await updateSalesOrder(selectedOrderId, payload);
        addToast(`Sales Order "${formData.salesOrderNo}" updated successfully.`, 'success');
      } else {
        await createSalesOrder(payload);
        addToast(`Sales Order "${formData.salesOrderNo}" created successfully.`, 'success');
      }
      setIsFormOpen(false);
      loadData();
    } catch (error) {
      addToast(error.message || 'Error occurred while saving Sales Order.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const triggerDeleteConfirm = (order) => {
    setOrderToDelete(order);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteSubmit = async () => {
    setSubmitLoading(true);
    try {
      await deleteSalesOrder(orderToDelete.id);
      addToast(`Sales Order "${orderToDelete.salesOrderNo}" successfully deleted.`, 'success');
      setDeleteConfirmOpen(false);
      loadData();
    } catch (error) {
      addToast(error.message || 'Failed to delete Sales Order.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const getStatusLabel = (code) => {
    switch (code) {
      case 1: return 'Pending';
      case 2: return 'Processing';
      case 3: return 'Fulfilled';
      case 4: return 'Cancelled';
      default: return 'Unknown';
    }
  };

  return (
    <div>
      {/* 1. TOP HEADER BLOCK */}
      <div className="page-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div className="page-header-title">
          <h1>Sales Order Registry</h1>
          <p>Track wholesale medical device orders, manage shipping lines, record contract values, and invoice client hospitals.</p>
        </div>
        {!isFormOpen && (
          <button className="btn-primary" onClick={openCreateForm} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Create Sales Order
          </button>
        )}
      </div>

      {/* 2. DASHBOARD METRICS SUMMARY */}
      {!isFormOpen && (
        <div className="mock-dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="metric-card">
            <div className="metric-card-header">
              <span>Total Orders</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--primary-cyan)" strokeWidth="2">
                <rect x="3" y="4" width="18" height="15" rx="2" ry="2" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div className="metric-card-value">{dashboardMetrics.totalCount} Orders</div>
            <div className="metric-trend trend-up">
              <span>Registered in database</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-card-header">
              <span>Active Orders</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--primary-cyan)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <div className="metric-card-value">{dashboardMetrics.pendingCount} Pending</div>
            <div className="metric-trend trend-down" style={{ color: 'var(--color-info)' }}>
              <span>Awaiting fulfillment</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-card-header">
              <span>Total Contract Value</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--primary-cyan)" strokeWidth="2">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div className="metric-card-value">${dashboardMetrics.grossValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <div className="metric-trend trend-up">
              <span>Cumulative value</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-card-header">
              <span>Outstanding Balance</span>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--color-error)" strokeWidth="2">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div className="metric-card-value" style={{ color: dashboardMetrics.dueValue > 0 ? 'var(--color-error)' : 'inherit' }}>
              ${dashboardMetrics.dueValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="metric-trend" style={{ color: 'var(--text-muted)' }}>
              <span>Total unreceived funds</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN WORKSPACE VIEW (LIST VIEW VS FORM VIEW) */}
      {isFormOpen ? (
        /* ================== MASTER-DETAIL FORM SCREEN ================== */
        <div className="table-card" style={{ padding: '2rem' }}>
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, color: 'var(--primary-cyan)' }}>
              {isEditMode ? `Edit Sales Order: ${formData.salesOrderNo}` : 'New Sales Order Entry'}
            </h2>
            <button className="btn-secondary" onClick={() => setIsFormOpen(false)}>Back to Registry</button>
          </div>

          <form onSubmit={handleFormSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
              {/* Order Number */}
              <div className="input-group">
                <label>Sales Order Number</label>
                <input 
                  type="text" 
                  value={formData.salesOrderNo}
                  onChange={(e) => handleMasterChange('salesOrderNo', e.target.value)}
                  placeholder="e.g. SO-00124"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px', borderRadius: '6px' }}
                  disabled={isEditMode}
                />
                {formErrors.salesOrderNo && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px' }}>{formErrors.salesOrderNo}</span>}
              </div>

              {/* Customer ID */}
              <div className="input-group">
                <label>Client Customer ID</label>
                <input 
                  type="number" 
                  value={formData.customerId}
                  onChange={(e) => handleMasterChange('customerId', e.target.value)}
                  placeholder="e.g. 101"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px', borderRadius: '6px' }}
                />
                {formErrors.customerId && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px' }}>{formErrors.customerId}</span>}
              </div>

              {/* Order Date */}
              <div className="input-group">
                <label>Order Entry Date</label>
                <input 
                  type="date" 
                  value={formData.salesOrderDate}
                  onChange={(e) => handleMasterChange('salesOrderDate', e.target.value)}
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px', borderRadius: '6px' }}
                />
                {formErrors.salesOrderDate && <span style={{ color: 'var(--color-error)', fontSize: '0.8rem', marginTop: '4px' }}>{formErrors.salesOrderDate}</span>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
              {/* Order Status */}
              <div className="input-group">
                <label>Fulfillment Stage</label>
                <select
                  value={formData.statusCode}
                  onChange={(e) => handleMasterChange('statusCode', parseInt(e.target.value))}
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px', borderRadius: '6px', height: '48px' }}
                >
                  <option value={1} style={{ background: '#222' }}>Pending Invoice</option>
                  <option value={2} style={{ background: '#222' }}>In Processing / Packaging</option>
                  <option value={3} style={{ background: '#222' }}>Fully Shipped / Fulfilled</option>
                  <option value={4} style={{ background: '#222' }}>Cancelled Order</option>
                </select>
              </div>

              {/* Received Amount */}
              <div className="input-group">
                <label>Received Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={formData.totalRecievedAmount}
                  onChange={(e) => handleMasterChange('totalRecievedAmount', e.target.value)}
                  placeholder="0.00"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px', borderRadius: '6px' }}
                />
              </div>
            </div>

            {/* DETAIL ITEMS TABLE */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: 'var(--primary-cyan)' }}>Order Line Items</h3>
              <button type="button" className="btn-secondary" onClick={addLineRow} style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>+</span> Add Row
              </button>
            </div>

            <div className="table-responsive" style={{ marginBottom: '2.5rem', border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
              <table className="medicare-table" style={{ margin: 0 }}>
                <thead>
                  <tr>
                    <th style={{ width: '30%' }}>Select Item Name</th>
                    <th style={{ width: '10%' }}>Quantity</th>
                    <th style={{ width: '12%' }}>Unit Price ($)</th>
                    <th style={{ width: '10%' }}>Discount ($)</th>
                    <th style={{ width: '10%' }}>Tax ($)</th>
                    <th style={{ width: '13%' }}>Line Total ($)</th>
                    <th style={{ width: '10%' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.salesOrderLists.map((line, index) => {
                    const rowTotal = (line.quantity || 0) * (line.price || 0);
                    return (
                      <tr key={index}>
                        <td>
                          <select
                            value={line.itemId}
                            onChange={(e) => handleLineChange(index, 'itemId', e.target.value)}
                            style={{ width: '100%', padding: '8px 10px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '4px' }}
                          >
                            <option value="" style={{ background: '#222' }}>-- Select Item --</option>
                            {items.map(it => (
                              <option key={it.id} value={it.id} style={{ background: '#222' }}>
                                {it.name} ({it.power})
                              </option>
                            ))}
                          </select>
                          {formErrors.lines?.[index] && (
                            <span style={{ color: 'var(--color-error)', fontSize: '0.75rem', display: 'block', marginTop: '4px' }}>
                              {formErrors.lines[index]}
                            </span>
                          )}
                        </td>
                        <td>
                          <input 
                            type="number"
                            min="1"
                            value={line.quantity}
                            onChange={(e) => handleLineChange(index, 'quantity', e.target.value)}
                            style={{ width: '100%', padding: '8px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '4px', textAlign: 'right' }}
                          />
                        </td>
                        <td>
                          <input 
                            type="number"
                            step="0.01"
                            min="0"
                            value={line.price}
                            onChange={(e) => handleLineChange(index, 'price', e.target.value)}
                            style={{ width: '100%', padding: '8px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '4px', textAlign: 'right' }}
                          />
                        </td>
                        <td>
                          <input 
                            type="number"
                            step="0.01"
                            min="0"
                            value={line.discount}
                            onChange={(e) => handleLineChange(index, 'discount', e.target.value)}
                            style={{ width: '100%', padding: '8px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '4px', textAlign: 'right' }}
                          />
                        </td>
                        <td>
                          <input 
                            type="number"
                            step="0.01;0"
                            min="0"
                            value={line.tax}
                            onChange={(e) => handleLineChange(index, 'tax', e.target.value)}
                            style={{ width: '100%', padding: '8px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '4px', textAlign: 'right' }}
                          />
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--text-main)', paddingRight: '1.5rem' }}>
                          ${rowTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td>
                          <button 
                            type="button" 
                            onClick={() => removeLineRow(index)}
                            style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-error)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', transition: '0.2s' }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* REAL-TIME CALCULATIONS CARD */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2.5rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1.5rem', width: '350px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <span>Gross Order Amount:</span>
                  <span>${computedFormTotals.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <span>Total Discount Allowed:</span>
                  <span style={{ color: 'var(--color-info)' }}>-${computedFormTotals.totalDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <span>Total Tax Surcharges:</span>
                  <span>+${computedFormTotals.totalTax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <hr style={{ border: 'none', borderBottom: '1px solid var(--border-color)', margin: '15px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '1.05rem', fontWeight: 700, color: 'var(--primary-cyan)' }}>
                  <span>Grand Net Payable:</span>
                  <span>${computedFormTotals.totalPayable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem', fontWeight: 600, color: computedFormTotals.due > 0 ? 'var(--color-error)' : 'var(--text-main)' }}>
                  <span>Outstand Due Balance:</span>
                  <span>${computedFormTotals.due.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            {/* BUTTONS BAR */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <button type="button" className="btn-secondary" onClick={() => setIsFormOpen(false)} disabled={submitLoading}>
                Cancel Changes
              </button>
              <button type="submit" className="btn-primary" disabled={submitLoading}>
                {submitLoading ? 'Registering Order...' : (isEditMode ? 'Update Sales Order' : 'Create Sales Order')}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* ================== REGISTRY GRID & FILTER VIEW ================== */
        <div>
          {/* SEARCH & FILTERS BAR */}
          <div className="table-card" style={{ padding: '1rem 1.5rem', display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: '1.5rem' }}>
            {/* Search query */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.15)', border: '1px solid var(--border-color)', borderRadius: '20px', padding: '0px 15px' }}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--text-muted)" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input 
                type="text" 
                placeholder="Search orders by number or customer ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ background: 'transparent', border: 'none', outline: 'none', color: '#fff', padding: '10px 12px', fontSize: '0.9rem', width: '100%' }}
              />
            </div>

            {/* Status code filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Filter Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: '#fff', padding: '8px 12px', borderRadius: '20px', fontSize: '0.85rem', width: '160px' }}
              >
                <option value="" style={{ background: '#222' }}>All Stages</option>
                <option value="1" style={{ background: '#222' }}>Pending Invoice</option>
                <option value="2" style={{ background: '#222' }}>Processing</option>
                <option value="3" style={{ background: '#222' }}>Fulfilled</option>
                <option value="4" style={{ background: '#222' }}>Cancelled</option>
              </select>
            </div>
          </div>

          {/* MAIN DATATABLE */}
          <div className="table-card">
            {loading ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <span className="animate-pulse">Retrieving records from hospital server...</span>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No sales orders match the active query descriptors.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="medicare-table">
                  <thead>
                    <tr>
                      <th>Order No</th>
                      <th>Customer ID</th>
                      <th>Order Date</th>
                      <th style={{ textAlign: 'right' }}>Total Amount</th>
                      <th style={{ textAlign: 'right' }}>Payable Amount</th>
                      <th style={{ textAlign: 'right' }}>Received</th>
                      <th style={{ textAlign: 'right' }}>Due Balance</th>
                      <th style={{ textAlign: 'center' }}>Fulfillment Status</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => {
                      const statusClass = getStatusLabel(order.statusCode).toLowerCase();
                      return (
                        <tr key={order.id}>
                          <td>
                            <span className="code-font" style={{ fontWeight: 600, color: 'var(--primary-cyan)' }}>
                              {order.salesOrderNo}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: 500 }}>Customer {order.customerId}</div>
                          </td>
                          <td>
                            {order.salesOrderDate ? order.salesOrderDate.substring(0, 10) : 'N/A'}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            ${(order.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--primary-cyan)' }}>
                            ${(order.totalPayableAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            ${(order.totalRecievedAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ textAlign: 'right', fontWeight: 600, color: (order.totalDueAmount || 0) > 0 ? 'var(--color-error)' : 'inherit' }}>
                            ${(order.totalDueAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`status-badge status-${statusClass}`}>
                              {getStatusLabel(order.statusCode)}
                            </span>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <button 
                                className="btn-secondary" 
                                style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '4px' }}
                                onClick={() => openEditForm(order)}
                              >
                                Edit
                              </button>
                              <button 
                                className="btn-primary" 
                                style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '4px', background: 'var(--color-error)' }}
                                onClick={() => triggerDeleteConfirm(order)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================== MODALS ========================== */}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmOpen && (
        <div className="modal-backdrop">
          <div className="modal-container" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>Delete Sales Record</h3>
              <button className="modal-close-btn" onClick={() => setDeleteConfirmOpen(false)}>&times;</button>
            </div>
            <div className="modal-body" style={{ textAlign: 'left' }}>
              <p style={{ margin: 0, color: 'var(--text-main)' }}>
                Are you absolutely sure you want to permanently delete the sales order <strong>{orderToDelete?.salesOrderNo}</strong>?
              </p>
              <p style={{ marginTop: '10px', marginBottom: 0, fontSize: '0.85rem', color: 'var(--color-error)' }}>
                Warning: This will delete the main sales record along with all nested order line items from the database.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setDeleteConfirmOpen(false)} disabled={submitLoading}>Cancel</button>
              <button 
                className="btn-primary" 
                style={{ background: 'var(--color-error)', color: '#fff', boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)' }} 
                onClick={handleDeleteSubmit} 
                disabled={submitLoading}
              >
                {submitLoading ? 'Deleting...' : 'Delete Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
