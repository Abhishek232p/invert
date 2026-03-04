import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './layout'

const Dashboard = lazy(() =>
  import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })),
)
const Products = lazy(() =>
  import('./pages/Products').then((module) => ({ default: module.Products })),
)
const ProductDetail = lazy(() =>
  import('./pages/ProductDetail').then((module) => ({ default: module.ProductDetail })),
)
const Orders = lazy(() =>
  import('./pages/Orders').then((module) => ({ default: module.Orders })),
)
const Suppliers = lazy(() =>
  import('./pages/Suppliers').then((module) => ({ default: module.Suppliers })),
)
const Reports = lazy(() =>
  import('./pages/Reports').then((module) => ({ default: module.Reports })),
)
const Users = lazy(() =>
  import('./pages/Users').then((module) => ({ default: module.Users })),
)

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Suspense
          fallback={
            <div className="loading-state" role="status" aria-live="polite">
              Loading SmartStock IMS…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:sku" element={<ProductDetail />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/users" element={<Users />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  )
}

export default App
