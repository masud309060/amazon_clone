import "./App.css";
import Header from "./components/Header/Header";
import Home from "./components/Home/Home";
import Footer from "./components/Footer/Footer";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useStateValue } from "./State/StateProvider";
import { lazy, Suspense, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import env from "./config/env";

const Checkout = lazy(() => import("./components/Checkout/Checkout"));
const Login = lazy(() => import("./components/Login/Login"));
const Payment = lazy(() => import("./components/Payment/Payment"));
const Orders = lazy(() => import("./components/Orders/Orders"));
const ProductDetail = lazy(() => import("./components/ProductDetail/ProductDetail"));

const stripePromise = env.stripePublishableKey
  ? loadStripe(env.stripePublishableKey)
  : null;

const ROUTE_TITLES = {
  "/": "Amazon Clone — Online Shopping",
  "/login": "Sign In | Amazon Clone",
  "/checkout": "Shopping Basket | Amazon Clone",
  "/payment": "Checkout & Payment | Amazon Clone",
  "/orders": "Your Orders | Amazon Clone",
};

function PageFallback() {
  return (
    <div className="app__loading" role="status" aria-live="polite">
      Loading...
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const [, dispatch] = useStateValue();

  useEffect(() => {
    if (location.pathname.startsWith("/product/")) {
      document.title = "Product Details | Amazon Clone";
    } else {
      document.title = ROUTE_TITLES[location.pathname] || "Amazon Clone — Online Shopping";
    }
  }, [location.pathname]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      dispatch({
        type: 'SET_USER',
        user: authUser || null,
      });
    });

    return () => unsubscribe();
  }, [dispatch]);

  return (
    <div className="app" id="top">
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route
            path="/login"
            element={
              <main id="main-content" tabIndex={-1}>
                <Login />
              </main>
            }
          />

          <Route
            path="/orders"
            element={
              <>
                <Header />
                <main id="main-content" className="app__main" tabIndex={-1}>
                  <Orders />
                </main>
                <Footer />
              </>
            }
          />

          <Route
            path="/checkout"
            element={
              <>
                <Header />
                <main id="main-content" className="app__main" tabIndex={-1}>
                  <Checkout />
                </main>
                <Footer />
              </>
            }
          />

          <Route
            path="/payment"
            element={
              <>
                <Header />
                <main id="main-content" className="app__main" tabIndex={-1}>
                  {stripePromise ? (
                    <Elements stripe={stripePromise}>
                      <Payment />
                    </Elements>
                  ) : (
                    <div className="app__notice">
                      Stripe publishable key is not configured in <code>.env</code>.
                    </div>
                  )}
                </main>
              </>
            }
          />

          <Route
            path="/product/:id"
            element={
              <>
                <Header />
                <main id="main-content" className="app__main" tabIndex={-1}>
                  <ProductDetail />
                </main>
                <Footer />
              </>
            }
          />

          <Route
            path="/"
            element={
              <>
                <Header />
                <main id="main-content" className="app__main" tabIndex={-1}>
                  <Home />
                </main>
                <Footer />
              </>
            }
          />
        </Routes>
      </Suspense>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}

export default App;
