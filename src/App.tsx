import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Cakes from './pages/Cakes';
import CakeDetails from './pages/CakeDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Favorites from './pages/Favorites';
import About from './pages/About';
import Contact from './pages/Contact';
import CustomCake from './pages/CustomCake';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { OrderProvider } from './context/OrderContext';

function App() {
  return (
    <Router>
      <OrderProvider>
        <CartProvider>
          <FavoritesProvider>
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/cakes" element={<Cakes />} />
                <Route path="/cakes/:slug" element={<CakeDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/order-success/:orderId" element={<OrderSuccess />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/custom-cake" element={<CustomCake />} />
              </Routes>
            </Layout>
          </FavoritesProvider>
        </CartProvider>
      </OrderProvider>
    </Router>
  );
}

export default App;
