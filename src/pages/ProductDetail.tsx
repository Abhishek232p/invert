import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  CloudArrowUpIcon,
  PhotoIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

type ForecastPoint = {
  label: string
  stock: number
}

type ProductDetailResponse = {
  product: {
    sku: string
    category: string
    price: number
    quantity: number
    supplier: string
    leadTimeDaysMin: number
    leadTimeDaysMax: number
    name: string
  }
  forecast: ForecastPoint[]
}

type Suggestion = {
  id: number
  category: string
  confidence: number
}

const suggestions: Suggestion[] = [
  { id: 1, category: 'Peripherals', confidence: 94 },
  { id: 2, category: 'Office', confidence: 71 },
  { id: 3, category: 'Accessories', confidence: 63 },
]

export function ProductDetail() {
  const { sku } = useParams()
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [autoCategory, setAutoCategory] = useState<Suggestion | null>(null)
  const [isPredicting, setIsPredicting] = useState(false)
  const [product, setProduct] = useState<ProductDetailResponse | null>(null)
  const [loadingProduct, setLoadingProduct] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const productName = useMemo(
    () => product?.product.name ?? (sku ?? 'Product'),
    [product, sku],
  )

  useEffect(() => {
    if (!sku) return
    let isMounted = true

    fetch(`/api/products/${encodeURIComponent(sku)}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Unable to load product details.')
        }
        return response.json() as Promise<ProductDetailResponse>
      })
      .then((json) => {
        if (!isMounted) return
        setProduct(json)
        setLoadingProduct(false)
        setLoadError(null)
      })
      .catch(() => {
        if (!isMounted) return
        setLoadError('Unable to load product details.')
        setLoadingProduct(false)
      })

    return () => {
      isMounted = false
    }
  }, [sku])

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    const dropped = event.dataTransfer.files?.[0]
    if (dropped) {
      handleFile(dropped)
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0]
    if (selected) {
      handleFile(selected)
    }
  }

  const handleFile = (selected: File) => {
    setError(null)
    if (!selected.type.startsWith('image/')) {
      setError('Upload must be an image file (PNG, JPG, or GIF).')
      return
    }
    setFile(selected)
    setIsPredicting(true)

    setTimeout(() => {
      setAutoCategory(suggestions[0])
      setIsPredicting(false)
    }, 900)
  }

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!isDragging) {
      setIsDragging(true)
    }
  }

  const onDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">{productName}</h1>
          <p className="page-subtitle">
            SKU {sku} · AI assisted forecasts and smart categorization.
          </p>
        </div>
        <button className="secondary-button">
          <CloudArrowUpIcon className="icon-16" />
          Sync with ERP
        </button>
      </header>

      <section className="grid-product-detail">
        <article className="card">
          <header className="card-header">
            <h2 className="card-title">Product information</h2>
          </header>
          <div className="card-body product-info-grid">
            <div>
              <div className="field-label">SKU</div>
              <div className="field-value">{product?.product.sku ?? sku}</div>
            </div>
            <div>
              <div className="field-label">Category</div>
              <div className="field-value">{product?.product.category ?? '—'}</div>
            </div>
            <div>
              <div className="field-label">Price</div>
              <div className="field-value">
                {product ? `$${product.product.price.toFixed(2)}` : '—'}
              </div>
            </div>
            <div>
              <div className="field-label">On hand</div>
              <div className="field-value">
                {product ? `${product.product.quantity} units` : '—'}
              </div>
            </div>
            <div>
              <div className="field-label">Supplier</div>
              <div className="field-value">{product?.product.supplier ?? '—'}</div>
            </div>
            <div>
              <div className="field-label">Lead time</div>
              <div className="field-value">
                {product
                  ? `${product.product.leadTimeDaysMin}–${product.product.leadTimeDaysMax} days`
                  : '—'}
              </div>
            </div>
          </div>
        </article>

        <article className="card forecast-card">
          <header className="card-header">
            <div>
              <h2 className="card-title">AI forecast</h2>
              <p className="card-subtitle">Projected stock levels with learned demand patterns.</p>
            </div>
          </header>
          <div className="card-body chart-body">
            {loadError && (
              <div className="loading-state" role="alert">
                {loadError}
              </div>
            )}
            {!loadError && loadingProduct && (
              <div className="loading-state" role="status">
                Loading forecast…
              </div>
            )}
            {!loadError && !loadingProduct && product && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={product.forecast}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, borderColor: '#E5E7EB', fontSize: 12 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="stock"
                    stroke="#059669"
                    fill="#A7F3D0"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="card upload-card">
          <header className="card-header">
            <div>
              <h2 className="card-title">Images and AI categorization</h2>
              <p className="card-subtitle">
                Drop a product image to let SmartStock suggest categories.
              </p>
            </div>
          </header>
          <div className="card-body upload-body">
            <div
              className={`dropzone ${isDragging ? 'dropzone-active' : ''}`}
              onDrop={handleDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              aria-label="Product image upload dropzone"
            >
              <PhotoIcon className="icon-32" />
              <p>Drag and drop an image, or click to browse.</p>
              <input
                type="file"
                accept="image/*"
                aria-label="Product image"
                onChange={handleFileChange}
              />
            </div>
            {error && <p className="error-text">{error}</p>}

            {file && (
              <div className="preview-row">
                <div className="preview-image">
                  <img src={URL.createObjectURL(file)} alt={file.name} />
                </div>
                <div className="preview-meta">
                  <div className="field-label">Uploaded image</div>
                  <div className="field-value">{file.name}</div>
                </div>
              </div>
            )}

            <div className="ai-suggestion">
              <div className="ai-suggestion-header">
                <SparklesIcon className="icon-16" />
                <span>AI auto-categorization</span>
              </div>
              {isPredicting && <p className="ai-status">Analyzing image and suggesting category…</p>}
              {!isPredicting && autoCategory && (
                <div className="ai-suggestion-body">
                  <div className="field-label">Suggested category</div>
                  <div className="field-value">{autoCategory.category}</div>
                  <div className="ai-confidence">
                    <div className="ai-confidence-bar">
                      <div
                        className="ai-confidence-fill"
                        style={{ width: `${autoCategory.confidence}%` }}
                      />
                    </div>
                    <span className="ai-confidence-value">
                      {autoCategory.confidence}% confidence
                    </span>
                  </div>
                </div>
              )}
              {!isPredicting && !autoCategory && (
                <p className="ai-status">Upload an image to see AI category suggestions.</p>
              )}
            </div>
          </div>
        </article>
      </section>
    </div>
  )
}
