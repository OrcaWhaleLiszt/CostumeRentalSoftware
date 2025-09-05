import React, { useState } from 'react';
import './App.css';
import FormularioPage from './components/FormularioPage';
import EstadoPage from './components/EstadoPage';

function App() {
  const [currentPage, setCurrentPage] = useState('formulario'); // 'formulario' or 'estado'
  const [currentMode, setCurrentMode] = useState('rentas'); // 'rentas' or 'ventas'
  const [records, setRecords] = useState({
    rentas: [],
    ventas: []
  });
  
  const [transactions, setTransactions] = useState([]);
  const [prefilledFormData, setPrefilledFormData] = useState(null);

  const calculateStatus = (record, type) => {
    if (type === 'ventas') return 'Completed';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to compare only dates
    
    const rentalDate = new Date(record.rentalDate);
    rentalDate.setHours(0, 0, 0, 0);
    
    const returnDate = new Date(record.returnDate);
    returnDate.setHours(0, 0, 0, 0);
    
    // If manually marked as returned, keep that status
    if (record.status === 'Devuelto') return 'Devuelto';
    
    // Clear apartado logic: blue when future, orange when date arrives
    if (rentalDate > today) {
      return 'Apartado'; // Future rental date = blue
    } else if (record.originallyApartado && (rentalDate.getTime() <= today.getTime())) {
      // Apartados that reach their date = orange (En Renta), never red
      return 'En Renta';
    } else if (rentalDate.getTime() === today.getTime() || (rentalDate < today && today < returnDate)) {
      return 'En Renta'; // Today or between rental and return date
    } else if (today.getTime() === returnDate.getTime() || today > returnDate) {
      return 'En Renta Tarde'; // On return date or overdue
    }
    
    return 'En Renta'; // Default fallback
  };

  const addRecord = (type, record) => {
    // Handle Rentar mode - delete apartado and create new rental
    if (record.isRentarMode && record.originalApartadoId) {
      // Delete the original apartado
      deleteRecord('rentas', record.originalApartadoId);
      
      // Create new rental record (not apartado anymore)
      const newRecord = {
        ...record,
        id: Date.now(),
        createdAt: new Date(),
        originallyApartado: true, // Remember it was originally an apartado
        isRentarMode: undefined, // Remove the flag
        originalApartadoId: undefined, // Remove the flag
        status: 'En Renta' // Force it to be En Renta (orange)
      };
      
      setRecords(prev => ({
        ...prev,
        [type]: [...prev[type], newRecord]
      }));
      
      // Clear prefilled data
      setPrefilledFormData(null);
      
      return newRecord;
    }
    
    // Normal record creation
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const rentalDate = new Date(record.rentalDate);
    rentalDate.setHours(0, 0, 0, 0);
    const isApartado = rentalDate > today;
    
    // Use the manually entered ticket number, not auto-generated
    const newRecord = {
      ...record,
      id: Date.now(),
      createdAt: new Date(),
      originallyApartado: isApartado, // Mark if this was originally an apartado
      status: calculateStatus({ ...record, originallyApartado: isApartado }, type)
    };
    
    setRecords(prev => ({
      ...prev,
      [type]: [...prev[type], newRecord]
    }));
    
    return newRecord;
  };

  const updateRecord = (type, id, updates) => {
    setRecords(prev => ({
      ...prev,
      [type]: prev[type].map(record => 
        record.id === id ? { ...record, ...updates } : record
      )
    }));
  };

  const markAsReturned = (type, id) => {
    updateRecord(type, id, { status: 'Devuelto' });
  };

  const deleteRecord = (type, id) => {
    setRecords(prev => ({
      ...prev,
      [type]: prev[type].filter(record => record.id !== id)
    }));
  };

  // Function to refresh statuses based on current date
  const refreshStatuses = () => {
    setRecords(prev => ({
      ...prev,
      rentas: prev.rentas.map(record => ({
        ...record,
        status: calculateStatus(record, 'rentas')
      }))
    }));
  };

  // Transaction functions
  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: Date.now(),
      date: new Date().toISOString(),
    };
    setTransactions(prev => [...prev, newTransaction]);
  };

  // Rentar function - redirects to form with prefilled data
  const handleRentar = (apartadoId) => {
    const apartado = records.rentas.find(r => r.id === apartadoId);
    if (apartado) {
      // Set prefilled data for the form
      setPrefilledFormData({
        ...apartado,
        isRentarMode: true,
        originalApartadoId: apartadoId
      });
      // Switch to formulario page
      setCurrentPage('formulario');
    }
  };


  return (
    <div className="app">
      {/* Universal Header */}
      <header className="universal-header">
        {/* Primary page switcher */}
        <div className="primary-tabs">
          <button 
            className={`tab-button ${currentPage === 'formulario' ? 'active' : ''}`}
            onClick={() => setCurrentPage('formulario')}
          >
            Formulario
          </button>
          <button 
            className={`tab-button ${currentPage === 'estado' ? 'active' : ''}`}
            onClick={() => setCurrentPage('estado')}
          >
            Estado
          </button>
        </div>
        
        {/* Secondary mode switcher */}
        <div className="secondary-tabs">
          <button 
            className={`tab-button secondary ${currentMode === 'rentas' ? 'active' : ''}`}
            onClick={() => setCurrentMode('rentas')}
          >
            Rentas
          </button>
          <button 
            className={`tab-button secondary ${currentMode === 'ventas' ? 'active' : ''}`}
            onClick={() => setCurrentMode('ventas')}
          >
            Ventas
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {currentPage === 'formulario' ? (
          <FormularioPage 
            mode={currentMode}
            onAddRecord={addRecord}
            prefilledData={prefilledFormData}
            onClearPrefilled={() => setPrefilledFormData(null)}
          />
        ) : (
          <EstadoPage 
            mode={currentMode}
            records={records[currentMode]}
            allRecords={records}
            transactions={transactions}
            onUpdateRecord={(id, updates) => updateRecord(currentMode, id, updates)}
            onMarkAsReturned={(id) => markAsReturned(currentMode, id)}
            onDeleteRecord={(id) => deleteRecord(currentMode, id)}
            onRefreshStatuses={refreshStatuses}
            onAddTransaction={addTransaction}
            onRentar={handleRentar}
          />
        )}
      </main>
    </div>
  );
}

export default App;
