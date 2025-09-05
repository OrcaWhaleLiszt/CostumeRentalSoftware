import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { ClipboardList, Check, X, DollarSign, MoreVertical, PlayCircle } from 'lucide-react';

const EstadoPage = ({ mode, records, transactions, allRecords, onUpdateRecord, onMarkAsReturned, onDeleteRecord, onRefreshStatuses, onAddTransaction, onRentar }) => {
  const [viewFilter, setViewFilter] = useState('Todo Tiempo');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCards, setExpandedCards] = useState(new Set());
  const [finanzasExpanded, setFinanzasExpanded] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [newIncome, setNewIncome] = useState({ description: '', amount: '' });
  const [newExpense, setNewExpense] = useState({ description: '', amount: '' });

  // Refresh statuses when component mounts or when switching to rentals
  useEffect(() => {
    if (mode === 'rentas' && onRefreshStatuses) {
      onRefreshStatuses();
    }
  }, [mode, onRefreshStatuses]);

  const toggleCardExpansion = (cardId) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cardId)) {
        newSet.delete(cardId);
      } else {
        newSet.add(cardId);
      }
      return newSet;
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Apartado': return 'apartado';
      case 'En Renta': return 'en-renta';
      case 'En Renta Tarde': return 'en-renta-tarde';
      case 'Devuelto': return 'devuelto';
      case 'Completed': return 'completed';
      default: return 'en-renta';
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Apartado': return 'apartado';
      case 'En Renta': return 'en-renta';
      case 'En Renta Tarde': return 'en-renta-tarde';
      case 'Devuelto': return 'devuelto';
      case 'Completed': return 'completed';
      default: return 'en-renta';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('es-MX');
  };

  const truncateText = (text, maxLength = 30) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const filterRecordsByTime = useCallback((records, filter) => {
    const selectedDate = new Date(currentDate);
    
    switch (filter) {
      case 'Diario':
        const targetDay = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
        return records.filter(record => {
          // For apartados, use rental date instead of creation date
          if (record.status === 'Apartado' && record.rentalDate) {
            const rentalDate = new Date(record.rentalDate);
            const rentalDay = new Date(rentalDate.getFullYear(), rentalDate.getMonth(), rentalDate.getDate());
            return rentalDay.getTime() === targetDay.getTime();
          }
          
          // For other records, use creation date
          const recordDate = new Date(record.createdAt);
          const recordDay = new Date(recordDate.getFullYear(), recordDate.getMonth(), recordDate.getDate());
          return recordDay.getTime() === targetDay.getTime();
        });
      
      case 'Semanal':
        const weekStart = new Date(selectedDate);
        weekStart.setDate(selectedDate.getDate() - selectedDate.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);
        
        return records.filter(record => {
          // For apartados, check both creation and rental dates to include in weekly/monthly/yearly views
          if (record.status === 'Apartado' && record.rentalDate) {
            const createdDate = new Date(record.createdAt);
            const rentalDate = new Date(record.rentalDate);
            return (createdDate >= weekStart && createdDate <= weekEnd) || 
                   (rentalDate >= weekStart && rentalDate <= weekEnd);
          }
          
          const recordDate = new Date(record.createdAt);
          return recordDate >= weekStart && recordDate <= weekEnd;
        });
      
      case 'Mensual':
        const monthStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
        const monthEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);
        monthEnd.setHours(23, 59, 59, 999);
        
        return records.filter(record => {
          // For apartados, check both creation and rental dates to include in monthly views
          if (record.status === 'Apartado' && record.rentalDate) {
            const createdDate = new Date(record.createdAt);
            const rentalDate = new Date(record.rentalDate);
            return (createdDate >= monthStart && createdDate <= monthEnd) || 
                   (rentalDate >= monthStart && rentalDate <= monthEnd);
          }
          
          const recordDate = new Date(record.createdAt);
          return recordDate >= monthStart && recordDate <= monthEnd;
        });
      
      case 'Anual':
        const yearStart = new Date(selectedDate.getFullYear(), 0, 1);
        const yearEnd = new Date(selectedDate.getFullYear(), 11, 31);
        yearEnd.setHours(23, 59, 59, 999);
        
        return records.filter(record => {
          // For apartados, check both creation and rental dates to include in yearly views
          if (record.status === 'Apartado' && record.rentalDate) {
            const createdDate = new Date(record.createdAt);
            const rentalDate = new Date(record.rentalDate);
            return (createdDate >= yearStart && createdDate <= yearEnd) || 
                   (rentalDate >= yearStart && rentalDate <= yearEnd);
          }
          
          const recordDate = new Date(record.createdAt);
          return recordDate >= yearStart && recordDate <= yearEnd;
        });
      
      default: // 'Todo Tiempo'
        return records;
    }
  }, [currentDate]);

  const filteredRecords = useMemo(() => {
    let filtered = filterRecordsByTime(records, viewFilter);
    
    if (mode === 'rentas' && statusFilter !== 'Todos') {
      filtered = filtered.filter(record => record.status === statusFilter);
    }
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(record => 
        record.fullName.toLowerCase().includes(query) ||
        record.costumeDescription.toLowerCase().includes(query) ||
        record.phoneNumber.includes(query) ||
        record.ticketNumber.includes(query)
      );
    }
    
    return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [records, viewFilter, statusFilter, searchQuery, mode, filterRecordsByTime]);

  const financialSummary = useMemo(() => {
    // For finanzas, combine both ventas and rentas within the time frame
    const allRecordsArray = allRecords ? [...(allRecords.rentas || []), ...(allRecords.ventas || [])] : records;
    const timeFilteredRecords = filterRecordsByTime(allRecordsArray, viewFilter);
    
    // Separate by type for counting
    const rentalsInTimeframe = timeFilteredRecords.filter(record => record.rentalDate || record.returnDate);
    const salesInTimeframe = timeFilteredRecords.filter(record => !record.rentalDate && !record.returnDate);
    
    const totalRentals = rentalsInTimeframe.length;
    const totalPurchases = salesInTimeframe.length;
    
    // Income from all records in timeframe (both ventas and rentas)
    const recordIncome = timeFilteredRecords.reduce((sum, record) => {
      // Check if it's a rental or sale
      const isRental = record.rentalDate || record.returnDate;
      if (isRental) {
        return sum + (record.fullyPaid ? parseFloat(record.price || 0) : parseFloat(record.adelanto || 0));
      } else {
        return sum + parseFloat(record.price || 0);
      }
    }, 0);
    
    // Filter manual transactions by time as well
    const timeFilteredTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      const selectedDate = new Date(currentDate);
      
      switch (viewFilter) {
        case 'Diario':
          const targetDay = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
          const transactionDay = new Date(transactionDate.getFullYear(), transactionDate.getMonth(), transactionDate.getDate());
          return transactionDay.getTime() === targetDay.getTime();
        
        case 'Semanal':
          const weekStart = new Date(selectedDate);
          weekStart.setDate(selectedDate.getDate() - selectedDate.getDay());
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);
          weekEnd.setHours(23, 59, 59, 999);
          return transactionDate >= weekStart && transactionDate <= weekEnd;
        
        case 'Mensual':
          const monthStart = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
          const monthEnd = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);
          monthEnd.setHours(23, 59, 59, 999);
          return transactionDate >= monthStart && transactionDate <= monthEnd;
        
        case 'Anual':
          const yearStart = new Date(selectedDate.getFullYear(), 0, 1);
          const yearEnd = new Date(selectedDate.getFullYear(), 11, 31);
          yearEnd.setHours(23, 59, 59, 999);
          return transactionDate >= yearStart && transactionDate <= yearEnd;
        
        default: // 'Todo Tiempo'
          return true;
      }
    });
    
    const manualIncome = timeFilteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = timeFilteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalIncome = recordIncome + manualIncome;
    
    // Combine record transactions with manual transactions
    const recordTransactions = timeFilteredRecords.map(record => {
      const isRental = record.rentalDate || record.returnDate;
      return {
        ticketNumber: record.ticketNumber,
        amount: isRental 
          ? (record.fullyPaid ? parseFloat(record.price || 0) : parseFloat(record.adelanto || 0))
          : parseFloat(record.price || 0),
        type: 'income',
        description: `${isRental ? 'Renta' : 'Venta'} - ${record.fullName}`,
        date: record.createdAt
      };
    });
    
    const manualTransactions = timeFilteredTransactions.map(t => ({
      ticketNumber: t.id,
      amount: t.amount,
      type: t.type,
      description: t.description,
      date: new Date(t.date)
    }));
    
    const allTransactions = [...recordTransactions, ...manualTransactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort by date, newest first
    
    return {
      totalRentals,
      totalPurchases,
      income: totalIncome,
      expenses,
      transactions: allTransactions
    };
  }, [records, allRecords, transactions, viewFilter, currentDate, filterRecordsByTime]);

  const handleStatusChange = (recordId, newStatus) => {
    onUpdateRecord(recordId, { status: newStatus });
  };

  const toggleMenu = (cardId, event) => {
    event.stopPropagation();
    setActiveMenu(activeMenu === cardId ? null : cardId);
  };

  const handleMarkAsReturned = (cardId, event) => {
    event.stopPropagation();
    onMarkAsReturned(cardId);
    setActiveMenu(null);
  };

  const handleDelete = (cardId, event) => {
    event.stopPropagation();
    if (window.confirm('¿Estás seguro de que quieres eliminar este registro?')) {
      onDeleteRecord(cardId);
    }
    setActiveMenu(null);
  };

  const handleRentarClick = (cardId, event) => {
    event.stopPropagation();
    // Call the parent's Rentar function which will redirect to form
    onRentar(cardId);
    setActiveMenu(null);
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setActiveMenu(null);
    if (activeMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [activeMenu]);

  const getDateDisplayText = () => {
    const formatShortDate = (date) => {
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear().toString().slice(-2);
      return `${day}/${month}/${year}`;
    };
    
    switch (viewFilter) {
      case 'Todo Tiempo':
        return 'Todos';
      case 'Diario':
        return formatShortDate(currentDate);
      case 'Semanal':
        const weekStart = new Date(currentDate);
        weekStart.setDate(currentDate.getDate() - currentDate.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        return `${formatShortDate(weekStart)} - ${formatShortDate(weekEnd)}`;
      case 'Mensual':
        const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
        const year = currentDate.getFullYear().toString().slice(-2);
        return `${month}/${year}`;
      case 'Anual':
        return currentDate.getFullYear().toString();
      default:
        return 'Todos';
    }
  };

  const navigateDate = (direction) => {
    const newDate = new Date(currentDate);
    
    switch (viewFilter) {
      case 'Diario':
        newDate.setDate(currentDate.getDate() + direction);
        break;
      case 'Semanal':
        newDate.setDate(currentDate.getDate() + (direction * 7));
        break;
      case 'Mensual':
        newDate.setMonth(currentDate.getMonth() + direction);
        break;
      case 'Anual':
        newDate.setFullYear(currentDate.getFullYear() + direction);
        break;
      default:
        // No navigation for 'Todo Tiempo'
        return;
    }
    
    setCurrentDate(newDate);
  };

  const resetToToday = () => {
    setCurrentDate(new Date());
  };

  return (
    <div className="status-container">
      {/* Filters Bar */}
      <div className="filters-bar">
        <div className="filter-group">
          <label className="filter-label">Vista</label>
          <select 
            className="filter-select"
            value={viewFilter}
            onChange={(e) => setViewFilter(e.target.value)}
          >
            <option value="Todo Tiempo">Todo Tiempo</option>
            <option value="Diario">Diario</option>
            <option value="Semanal">Semanal</option>
            <option value="Mensual">Mensual</option>
            <option value="Anual">Anual</option>
          </select>
        </div>
        
        {mode === 'rentas' && (
          <div className="filter-group">
            <label className="filter-label">Estado</label>
            <select 
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="Todos">Todos</option>
              <option value="Apartado">Apartado</option>
              <option value="En Renta">En Renta</option>
              <option value="En Renta Tarde">En Renta Tarde</option>
              <option value="Devuelto">Devuelto</option>
            </select>
          </div>
        )}

        <div className="filter-group">
          <label className="filter-label">Búsqueda</label>
          <input
            type="text"
            className="filter-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, teléfono..."
          />
        </div>
      </div>

      {/* Date Navigation */}
      {viewFilter !== 'Todo Tiempo' && (
        <div className="date-navigation">
          <button 
            className="date-nav-button"
            onClick={() => navigateDate(-1)}
          >
            ←
          </button>
          
          <button 
            className="date-bubble"
            onClick={resetToToday}
          >
            {getDateDisplayText()}
          </button>
          
          <button 
            className="date-nav-button"
            onClick={() => navigateDate(1)}
          >
            →
          </button>
        </div>
      )}

      {/* Cards Container */}
      <div className="cards-container">
        {filteredRecords.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><ClipboardList size={48} /></div>
            <div className="empty-state-text">
              No hay {mode === 'rentas' ? 'rentas' : 'ventas'} registradas
            </div>
            <div className="empty-state-subtext">
              {viewFilter !== 'Todo Tiempo' && `para el período: ${viewFilter}`}
            </div>
          </div>
        ) : (
          filteredRecords.map(record => (
            <div 
              key={record.id}
              className={`record-card ${getStatusClass(record.status)}`}
              onClick={() => toggleCardExpansion(record.id)}
            >
              <div className="card-header">
                <span className="ticket-display">#{record.ticketNumber}</span>
                <div className="card-header-right">
                  <span className={`status-badge ${getStatusBadgeClass(record.status)}`}>
                    {record.status}
                  </span>
                  <div className="card-menu-container">
                    <button 
                      className="card-menu-button"
                      onClick={(e) => toggleMenu(record.id, e)}
                    >
                      <MoreVertical size={16} />
                    </button>
                    {activeMenu === record.id && (
                      <div className="card-menu">
                        {mode === 'rentas' && record.status === 'Apartado' && (
                          <button 
                            className="card-menu-item"
                            onClick={(e) => handleRentarClick(record.id, e)}
                          >
                            <PlayCircle size={16} /> Rentar
                          </button>
                        )}
                        {mode === 'rentas' && record.status !== 'Devuelto' && record.status !== 'Apartado' && (
                          <button 
                            className="card-menu-item"
                            onClick={(e) => handleMarkAsReturned(record.id, e)}
                          >
                            <Check size={16} /> Marcar como Devuelto
                          </button>
                        )}
                        <button 
                          className="card-menu-item delete"
                          onClick={(e) => handleDelete(record.id, e)}
                        >
                          <X size={16} /> Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="card-name">{record.fullName}</div>
              <div className="card-phone">
                <a href={`tel:${record.areaCode || '+52'}${record.phoneNumber}`} className="phone-link">
                  {record.areaCode || '+52'} {record.phoneNumber}
                </a>
              </div>
              <div className="card-description">
                {truncateText(record.costumeDescription)}
              </div>
              <div className="card-articles">
                {record.amountOfArticles} artículo{record.amountOfArticles !== '1' ? 's' : ''}
              </div>

              {expandedCards.has(record.id) && (
                <div className="card-expanded">
                  <div className="expanded-field">
                    <span className="expanded-label">Descripción Completa:</span>
                    <span className="expanded-value">{record.costumeDescription}</span>
                  </div>
                  
                  {record.costumeSize && (
                    <div className="expanded-field">
                      <span className="expanded-label">Talla de Traje:</span>
                      <span className="expanded-value">{record.costumeSize}</span>
                    </div>
                  )}
                  
                  <div className="expanded-field">
                    <span className="expanded-label">Precio:</span>
                    <span className="expanded-value">{formatCurrency(record.price)}</span>
                  </div>
                  
                  {mode === 'rentas' && (
                    <>
                      <div className="expanded-field">
                        <span className="expanded-label">Fecha de Renta:</span>
                        <span className="expanded-value">{formatDate(record.rentalDate)}</span>
                      </div>
                      
                      <div className="expanded-field">
                        <span className="expanded-label">Fecha de Devolución:</span>
                        <span className="expanded-value">{formatDate(record.returnDate)}</span>
                      </div>
                      
                      <div className="expanded-field">
                        <span className="expanded-label">Depósito:</span>
                        <span className="expanded-value">{record.depositType}</span>
                      </div>
                      
                      <div className="expanded-field">
                        <span className="expanded-label">Pago:</span>
                        <span className="expanded-value">{record.paymentType}</span>
                      </div>
                      
                      <div className="expanded-field">
                        <span className="expanded-label">Estado de Pago:</span>
                        <span className="expanded-value">
                          {record.fullyPaid 
                            ? 'Monto Liquidado' 
                            : `Adelanto: ${formatCurrency(record.adelanto)} / ${formatCurrency(record.price)}`
                          }
                        </span>
                      </div>
                      
                      <div className="expanded-field">
                        <span className="expanded-label">Cambiar Estado:</span>
                        <select 
                          className="filter-select"
                          value={record.status}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleStatusChange(record.id, e.target.value);
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <option value="Apartado">Apartado</option>
                          <option value="En Renta">En Renta</option>
                          <option value="En Renta Tarde">En Renta Tarde</option>
                          <option value="Devuelto">Devuelto</option>
                        </select>
                      </div>
                    </>
                  )}
                  
                  {record.address && (
                    <div className="expanded-field">
                      <span className="expanded-label">Dirección:</span>
                      <span className="expanded-value">{record.address}</span>
                    </div>
                  )}
                  
                  <div className="expanded-field">
                    <span className="expanded-label">Registrado:</span>
                    <span className="expanded-value">
                      {new Date(record.createdAt).toLocaleString('es-MX')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Finanzas Panel */}
      <div className={`finanzas-panel ${finanzasExpanded ? 'expanded' : ''}`}>
        <div className="finanzas-header" onClick={() => setFinanzasExpanded(!finanzasExpanded)}>
          <span className="finanzas-title"><DollarSign size={20} /> Finanzas</span>
          <span className="finanzas-toggle">▲</span>
        </div>
        
        <div className="finanzas-content">
          <div className="finanzas-summary">
            <div className="summary-item">
              <div className="summary-label">Total Rentas</div>
              <div className="summary-value">{financialSummary.totalRentals}</div>
            </div>
            
            <div className="summary-item">
              <div className="summary-label">Total Ventas</div>
              <div className="summary-value">{financialSummary.totalPurchases}</div>
            </div>
            
            <div className="summary-item">
              <div className="summary-label">Ingresos</div>
              <div className="summary-value">{formatCurrency(financialSummary.income)}</div>
            </div>
            
            <div className="summary-item">
              <div className="summary-label">Egresos</div>
              <div className="summary-value">{formatCurrency(financialSummary.expenses)}</div>
            </div>
          </div>

          {/* Add Income/Expense Forms */}
          <div className="finanzas-forms">
            <div className="finanzas-form-row">
              <div className="finanzas-form-group">
                <label className="finanzas-label">Agregar Ingreso</label>
                <div className="finanzas-input-row">
                  <input
                    type="text"
                    className="finanzas-input"
                    placeholder="Descripción"
                    value={newIncome.description}
                    onChange={(e) => setNewIncome(prev => ({ ...prev, description: e.target.value }))}
                  />
                  <input
                    type="number"
                    className="finanzas-input"
                    placeholder="0.00"
                    value={newIncome.amount}
                    onChange={(e) => setNewIncome(prev => ({ ...prev, amount: e.target.value }))}
                  />
                  <button 
                    className="finanzas-add-button income"
                    onClick={() => {
                      if (newIncome.description && newIncome.amount) {
                        onAddTransaction({
                          type: 'income',
                          description: newIncome.description,
                          amount: parseFloat(newIncome.amount)
                        });
                        setNewIncome({ description: '', amount: '' });
                      }
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="finanzas-form-row">
              <div className="finanzas-form-group">
                <label className="finanzas-label">Agregar Egreso</label>
                <div className="finanzas-input-row">
                  <input
                    type="text"
                    className="finanzas-input"
                    placeholder="Descripción"
                    value={newExpense.description}
                    onChange={(e) => setNewExpense(prev => ({ ...prev, description: e.target.value }))}
                  />
                  <input
                    type="number"
                    className="finanzas-input"
                    placeholder="0.00"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense(prev => ({ ...prev, amount: e.target.value }))}
                  />
                  <button 
                    className="finanzas-add-button expense"
                    onClick={() => {
                      if (newExpense.description && newExpense.amount) {
                        onAddTransaction({
                          type: 'expense',
                          description: newExpense.description,
                          amount: parseFloat(newExpense.amount)
                        });
                        setNewExpense({ description: '', amount: '' });
                      }
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="transactions-list">
            <h4 style={{ marginBottom: '12px', color: '#333', fontSize: '14px' }}>
              Transacciones ({viewFilter})
            </h4>
            
            {financialSummary.transactions.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#666', padding: '20px', fontSize: '14px' }}>
                No hay transacciones en este período
              </div>
            ) : (
              financialSummary.transactions.map((transaction, index) => (
                <div key={index} className="transaction-item">
                  <div className="transaction-info">
                    <div className="transaction-ticket">#{transaction.ticketNumber}</div>
                    <div className="transaction-type">{transaction.description}</div>
                  </div>
                  <div className={`transaction-amount ${transaction.type}`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EstadoPage;
