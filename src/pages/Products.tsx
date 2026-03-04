import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

type Product = {
  id: number
  sku: string
  name: string
  category: string
  quantity: number
  reorderPoint: number
  supplier: string
  status: string
}

export function Products() {
  const [items, setItems] = useState<Product[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    fetch('/api/products')
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Unable to load products.')
        }
        return response.json() as Promise<Product[]>
      })
      .then((json) => {
        if (!isMounted) return
        setItems(json)
        setError(null)
      })
      .catch(() => {
        if (!isMounted) return
        setError('Unable to load products. Try again shortly.')
      })

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">
            Centralize SKU, pricing, and supplier data with AI assistance.
          </p>
        </div>
        <button className="primary-button">Add product</button>
      </header>

      <section className="card">
        <header className="card-header">
          <h2 className="card-title">Catalog</h2>
        </header>
        <div className="card-body table-wrapper" role="region" aria-label="Products table">
          {error && (
            <div className="loading-state" role="alert">
              {error}
            </div>
          )}
          {!error && items.length === 0 ? (
            <div className="loading-state" role="status">
              Loading products…
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">SKU</th>
                  <th scope="col">Name</th>
                  <th scope="col">Category</th>
                  <th scope="col">Quantity</th>
                  <th scope="col">Reorder point</th>
                  <th scope="col">Supplier</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <Link className="table-link" to={`/products/${product.sku}`}>
                        {product.sku}
                      </Link>
                    </td>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>{product.quantity}</td>
                    <td>{product.reorderPoint}</td>
                    <td>{product.supplier}</td>
                    <td>
                      <span
                        className={
                          product.status === 'Low stock'
                            ? 'status-pill status-warning'
                            : product.status === 'Healthy'
                            ? 'status-pill status-success'
                            : 'status-pill status-neutral'
                        }
                      >
                        {product.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  )
}
