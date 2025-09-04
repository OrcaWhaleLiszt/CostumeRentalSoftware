# 🎭 Costume Rental Management App

A mobile-first React application for managing costume rentals and sales.

## 🚀 Features

### Universal Header
- **Primary tabs**: Switch between `Formulario` (Form) and `Estado` (Status)
- **Secondary tabs**: Switch between `Rentas` (Rentals) and `Ventas` (Purchases)

### 📝 Formulario (Form View)
- **Rental Form**: Complete rental management with dates, deposits, payment tracking
- **Purchase Form**: Simplified purchase recording
- **Auto-generated ticket numbers**: Format YYMMDDXXXX
- **Summary panels**: Print-ready receipts after form submission

### 📊 Estado (Status View)
- **Smart filtering**: Daily, Weekly, Monthly, Annual, or All Time
- **Status management**: Apartado, En Renta, En Renta Tarde, Devuelto
- **Expandable cards**: Tap to see full details
- **Color-coded status**: Visual status indicators

### 💰 Finanzas Panel
- **Expandable footer**: Slides up to show financial summary
- **Income tracking**: Automatic calculation based on time filters
- **Transaction history**: Detailed list of all income
- **Synchronized filtering**: Matches the main view filter

## 🎨 Design Features

- **Mobile-first**: Optimized for touch interfaces
- **Responsive design**: Works on all screen sizes
- **Modern UI**: Clean, intuitive interface with proper spacing
- **Print support**: Native print functionality for receipts
- **Touch-friendly**: Large tap targets and smooth animations

## 🛠️ Technology Stack

- **React 18**: Modern React with hooks
- **CSS3**: Custom CSS with mobile-first approach
- **No external dependencies**: Lightweight and fast

## 🚀 Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📱 Usage

### Creating a Rental
1. Select `Formulario` → `Rentas`
2. Fill in customer and costume details
3. Set rental and return dates
4. Choose deposit and payment type
5. Submit to generate ticket

### Creating a Sale
1. Select `Formulario` → `Ventas`
2. Fill in basic purchase information
3. Submit to generate receipt

### Managing Status
1. Select `Estado` → `Rentas` or `Ventas`
2. Use filters to view specific time periods
3. Tap cards to expand and see full details
4. Change rental status as needed

### Viewing Finances
1. Go to `Estado` page
2. Tap the `Finanzas` panel at the bottom
3. View income summary and transaction history
4. Use time filters to analyze different periods

## 🎯 Key Features

- **No login required**: Simple, direct access
- **Offline capable**: Works without internet connection
- **Print receipts**: Native browser printing
- **Auto-save**: All data persists in browser session
- **Mobile optimized**: Perfect for tablet/phone use

## 📋 Status Types

- **Apartado** (Blue): Reserved costume
- **En Renta** (Orange): Currently rented
- **En Renta Tarde** (Red): Overdue rental
- **Devuelto** (Gray): Returned costume
- **Completed** (Green): Completed sale

## 🔧 Customization

The app is designed to be easily customizable:
- Add new deposit types in `FormularioPage.js`
- Modify status types in `EstadoPage.js`
- Adjust colors and styling in `App.css`
- Add new form fields as needed

## 📞 Support

This app is designed for local costume rental businesses and can be easily deployed to any web hosting service for online access.
