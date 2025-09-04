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
    
    // Date-based status logic
    if (rentalDate > today) {
      return 'Apartado'; // Future rental date
    } else if (rentalDate.getTime() === today.getTime() || (rentalDate < today && today < returnDate)) {
      return 'En Renta'; // Today or between rental and return date
    } else if (today.getTime() === returnDate.getTime() || today > returnDate) {
      return 'En Renta Tarde'; // On return date or overdue
    }
    
    return 'En Renta'; // Default fallback
  };

  const addRecord = (type, record) => {
    const ticketNumber = generateTicketNumber();
    const newRecord = {
      ...record,
      ticketNumber,
      id: Date.now(),
      createdAt: new Date(),
      status: calculateStatus(record, type)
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

  const generateTicketNumber = () => {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const time = now.getTime().toString().slice(-4);
    return `${year}${month}${day}${time}`;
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
          />
        ) : (
          <EstadoPage 
            mode={currentMode}
            records={records[currentMode]}
            onUpdateRecord={(id, updates) => updateRecord(currentMode, id, updates)}
            onMarkAsReturned={(id) => markAsReturned(currentMode, id)}
            onDeleteRecord={(id) => deleteRecord(currentMode, id)}
            onRefreshStatuses={refreshStatuses}
          />
        )}
      </main>
    </div>
  );
}

export default App;
