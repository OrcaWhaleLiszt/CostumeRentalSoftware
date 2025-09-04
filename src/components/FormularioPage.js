import React, { useState, useEffect } from 'react';
import { Printer } from 'lucide-react';

const FormularioPage = ({ mode, onAddRecord, prefilledData, onClearPrefilled }) => {
  const [formData, setFormData] = useState({
    ticketNumber: '',
    fullName: '',
    costumeDescription: '',
    amountOfArticles: 0,
    costumeSize: '',
    price: '',
    rentalDate: '',
    returnDate: '',
    depositType: 'INE',
    depositAmount: '',
    paymentType: 'Cash',
    fullyPaid: true,
    adelanto: '',
    areaCode: '+52',
    phoneNumber: '',
    address: ''
  });

  const [showSummary, setShowSummary] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  // Handle prefilled data from Rentar
  useEffect(() => {
    if (prefilledData) {
      setFormData({
        ticketNumber: prefilledData.ticketNumber || '',
        fullName: prefilledData.fullName || '',
        costumeDescription: prefilledData.costumeDescription || '',
        amountOfArticles: prefilledData.amountOfArticles || 0,
        costumeSize: prefilledData.costumeSize || '',
        price: prefilledData.price || '',
        rentalDate: prefilledData.rentalDate || '',
        returnDate: prefilledData.returnDate || '',
        depositType: prefilledData.depositType || 'INE',
        depositAmount: prefilledData.depositAmount || '',
        paymentType: prefilledData.paymentType || 'Cash',
        fullyPaid: prefilledData.fullyPaid !== undefined ? prefilledData.fullyPaid : true,
        adelanto: prefilledData.adelanto || '',
        areaCode: prefilledData.areaCode || '+52',
        phoneNumber: prefilledData.phoneNumber || '',
        address: prefilledData.address || '',
        // Pass through Rentar mode flags
        isRentarMode: prefilledData.isRentarMode,
        originalApartadoId: prefilledData.originalApartadoId
      });
    }
  }, [prefilledData]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Add the record to the system
    const newRecord = onAddRecord(mode, formData);
    
    // Show summary
    setSubmittedData(newRecord);
    setShowSummary(true);
  };

  const handleCloseSummary = () => {
    setShowSummary(false);
    setSubmittedData(null);
    // Clear prefilled data if it exists
    if (onClearPrefilled) {
      onClearPrefilled();
    }
    // Reset form
    setFormData({
      ticketNumber: '',
      fullName: '',
      costumeDescription: '',
      amountOfArticles: 0,
      costumeSize: '',
      price: '',
      rentalDate: '',
      returnDate: '',
      depositType: 'INE',
      depositAmount: '',
      paymentType: 'Cash',
      fullyPaid: true,
      adelanto: '',
      areaCode: '+52',
      phoneNumber: '',
      address: ''
    });
  };

  const handlePrint = () => {
    window.print();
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

  const calculateTotal = () => {
    const price = parseFloat(formData.price) || 0;
    const depositAmount = (formData.depositType === 'Efectivo' || formData.depositType === 'Otro') 
      ? parseFloat(formData.depositAmount) || 0 
      : 0;
    
    if (mode === 'ventas') {
      return formatCurrency(price);
    }
    
    if (mode === 'rentas') {
      if (formData.fullyPaid) {
        // If there's a deposit amount, show: Precio de Renta + Monto Deposito
        if (depositAmount > 0) {
          return `${formatCurrency(price)} + ${formatCurrency(depositAmount)}`;
        } else {
          return formatCurrency(price);
        }
      } else {
        // If not fully paid (liquidado unchecked), show: Adelanto / Precio de renta
        const adelanto = parseFloat(formData.adelanto) || 0;
        return `${formatCurrency(adelanto)} / ${formatCurrency(price)}`;
      }
    }
    
    return formatCurrency(0);
  };

  if (showSummary && submittedData) {
    return (
      <div className="summary-overlay">
        <div className="summary-panel">
          <button className="summary-close" onClick={handleCloseSummary}>
            ×
          </button>
          
          <div className="summary-title">
            {mode === 'rentas' ? 'Resumen de Renta' : 'Resumen de Venta'}
          </div>
          
          <div className="ticket-number">
            Ticket: {submittedData.ticketNumber}
          </div>
          
          <div className="summary-field">
            <div className="summary-field-label">Nombre Completo</div>
            <div className="summary-field-value">{submittedData.fullName}</div>
          </div>
          
          <div className="summary-field">
            <div className="summary-field-label">Descripción del Disfraz</div>
            <div className="summary-field-value">{submittedData.costumeDescription}</div>
          </div>
          
          <div className="summary-field">
            <div className="summary-field-label">Cantidad de Artículos</div>
            <div className="summary-field-value">{submittedData.amountOfArticles}</div>
          </div>
          
          {submittedData.costumeSize && (
            <div className="summary-field">
              <div className="summary-field-label">Talla de Traje</div>
              <div className="summary-field-value">{submittedData.costumeSize}</div>
            </div>
          )}
          
          <div className="summary-field">
            <div className="summary-field-label">
              {mode === 'rentas' ? 'Precio de Renta' : 'Precio de Venta'}
            </div>
            <div className="summary-field-value">{formatCurrency(submittedData.price)}</div>
          </div>
          
          {mode === 'rentas' && (
            <>
              <div className="summary-field">
                <div className="summary-field-label">Fecha de Renta</div>
                <div className="summary-field-value">{formatDate(submittedData.rentalDate)}</div>
              </div>
              
              <div className="summary-field">
                <div className="summary-field-label">Fecha de Devolución</div>
                <div className="summary-field-value">{formatDate(submittedData.returnDate)}</div>
              </div>
              
              <div className="summary-field">
                <div className="summary-field-label">Tipo de Depósito</div>
                <div className="summary-field-value">
                  {submittedData.depositType}
                  {(submittedData.depositType === 'Efectivo' || submittedData.depositType === 'Otro') && 
                   submittedData.depositAmount && 
                   ` - ${formatCurrency(submittedData.depositAmount)}`}
                </div>
              </div>
              
              <div className="summary-field">
                <div className="summary-field-label">Tipo de Pago</div>
                <div className="summary-field-value">{submittedData.paymentType}</div>
              </div>
              
              <div className="summary-field">
                <div className="summary-field-label">Estado de Pago</div>
                <div className="summary-field-value">
                  {submittedData.fullyPaid 
                    ? 'Monto Liquidado' 
                    : `Adelanto: ${formatCurrency(submittedData.adelanto)} / ${formatCurrency(submittedData.price)}`
                  }
                </div>
              </div>
            </>
          )}
          
          <div className="summary-field">
            <div className="summary-field-label">Teléfono</div>
            <div className="summary-field-value">{submittedData.areaCode} {submittedData.phoneNumber}</div>
          </div>
          
          {submittedData.address && (
            <div className="summary-field">
              <div className="summary-field-label">Dirección</div>
              <div className="summary-field-value">{submittedData.address}</div>
            </div>
          )}
          
          <button className="print-button" onClick={handlePrint}>
            <Printer size={16} /> Imprimir
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Ticket # *</label>
          <input
            type="text"
            name="ticketNumber"
            value={formData.ticketNumber}
            onChange={handleInputChange}
            className="form-input"
            placeholder="Ej: 2024010001"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Nombre Completo *</label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleInputChange}
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Descripción del Disfraz *</label>
          <textarea
            name="costumeDescription"
            value={formData.costumeDescription}
            onChange={handleInputChange}
            className="form-textarea"
            rows="3"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group-half">
            <label className="form-label">Artículos</label>
            <input
              type="number"
              name="amountOfArticles"
              value={formData.amountOfArticles}
              onChange={handleInputChange}
              className="form-input"
              min="1"
              placeholder="0"
            />
          </div>
          
          <div className="form-group-half">
            <label className="form-label">Talla</label>
            <input
              type="text"
              name="costumeSize"
              value={formData.costumeSize}
              onChange={handleInputChange}
              className="form-input"
              placeholder="S, M, L"
            />
          </div>
        </div>

        {mode === 'rentas' && (
          <>
            <div className="form-group">
              <label className="form-label">Fecha de Renta *</label>
              <input
                type="date"
                name="rentalDate"
                value={formData.rentalDate}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Fecha de Devolución *</label>
              <input
                type="date"
                name="returnDate"
                value={formData.returnDate}
                onChange={handleInputChange}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Precio de Renta *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                className="form-input"
                step="0.01"
                min="0"
                placeholder="0.00"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group-half">
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    name="fullyPaid"
                    checked={formData.fullyPaid}
                    onChange={handleInputChange}
                    className="form-checkbox"
                    id="fullyPaid"
                  />
                  <label htmlFor="fullyPaid" className="checkbox-label">
                    Liquidado?
                  </label>
                </div>
              </div>
              
              <div className="form-group-half">
                <label className="form-label">Adelanto</label>
                <input
                  type="number"
                  name="adelanto"
                  value={formData.adelanto}
                  onChange={handleInputChange}
                  className="form-input"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  disabled={formData.fullyPaid}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Tipo de Pago</label>
              <select
                name="paymentType"
                value={formData.paymentType}
                onChange={handleInputChange}
                className="form-select"
              >
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta">Tarjeta</option>
                <option value="Transferencia">Transferencia</option>
              </select>
            </div>

            <div className="form-row">
              <div className="form-group-half">
                <label className="form-label">Depósito</label>
                <select
                  name="depositType"
                  value={formData.depositType}
                  onChange={handleInputChange}
                  className="form-select"
                >
                  <option value="INE">INE</option>
                  <option value="Efectivo">Efectivo</option>
                  <option value="Licencia">Licencia</option>
                  <option value="Pasaporte">Pasaporte</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
              
              <div className="form-group-half">
                <label className="form-label">Monto Depósito</label>
                <input
                  type="number"
                  name="depositAmount"
                  value={formData.depositAmount}
                  onChange={handleInputChange}
                  className="form-input"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  disabled={formData.depositType !== 'Efectivo' && formData.depositType !== 'Otro'}
                />
              </div>
            </div>
          </>
        )}

        {mode === 'ventas' && (
          <div className="form-group">
            <label className="form-label">Precio de Venta *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              className="form-input"
              step="0.01"
              min="0"
              placeholder="0.00"
              required
            />
          </div>
        )}

        <div className="form-row">
          <div className="form-group-quarter">
            <label className="form-label">Código</label>
            <input
              type="text"
              name="areaCode"
              value={formData.areaCode}
              onChange={handleInputChange}
              className="form-input"
              placeholder="+52"
            />
          </div>
          <div className="form-group-three-quarters">
            <label className="form-label">
              Teléfono {mode === 'ventas' ? '(Opcional)' : '*'}
            </label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              className="form-input"
              placeholder="1234567890"
              required={mode === 'rentas'}
            />
          </div>
        </div>

        {mode === 'rentas' && (
          <div className="form-group">
            <label className="form-label">Dirección (Opcional)</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              className="form-textarea"
              rows="2"
            />
          </div>
        )}

        <button 
          type="submit" 
          className={`submit-button ${mode === 'ventas' ? 'purchase' : ''}`}
        >
          {mode === 'rentas' ? 'Registrar Renta' : 'Registrar Venta'}
        </button>
      </form>

      {/* Footer with Total */}
      <div className="form-footer">
        <div className="total-display">
          <span className="total-label">Total:</span>
          <span className="total-amount">
            {calculateTotal()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default FormularioPage;
