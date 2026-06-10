'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Package, CheckCircle, Clock, ChevronLeft, RefreshCw } from 'lucide-react'
import BottomNavbar from '@/components/BottomNavbar'
import Loading from '@/components/loading/page'

import { Suspense } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

function OrderContent() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabQuery = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(tabQuery || 'incomplete')
  const [orders, setOrders] = useState([])
  const [incompleteProducts, setIncompleteProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      fetchOrders()
    }
  }, [status, session])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status])

  const fetchOrders = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    setError(null)
    try {
      const [res, prodRes] = await Promise.all([
        fetch(`${API_URL}/api/orders/user/${session.user.id}`),
        fetch(`${API_URL}/api/admin/products?limit=100`)
      ])
      const data = await res.json()
      const prodData = await prodRes.json()

      if (data.success) {
        setOrders(data.data || [])
      } else {
        setError(data.message || 'Failed to load orders')
      }

      if (prodData.success) {
        const incProducts = (prodData.data || []).filter(p => p.status === 'incomplete')
        setIncompleteProducts(incProducts)
      }
    } catch (err) {
      console.error(err)
      setError('Error loading orders')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Split orders by status — backend saves all as 'completed' after submit
  const completedOrders = orders.filter(o => o.status === 'completed')

  const mappedIncompleteProducts = incompleteProducts.map(p => ({
    _id: p._id,
    taskId: p._id,
    status: 'incomplete',
    orderAmount: p.orderAmount,
    commission: p.commission,
    createdAt: p.createdAt,
    products: [{
      name: p.name,
      image: p.image,
      unitPrice: p.orderAmount,
      quantity: 1
    }]
  }))

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    try {
      return new Date(dateStr).toLocaleString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    } catch {
      return dateStr
    }
  }

  const formatId = (id) => {
    if (!id) return '—'
    const str = id.toString()
    return str.length > 8 ? `#${str.slice(-8).toUpperCase()}` : `#${str.toUpperCase()}`
  }

  // if (status === 'loading' || loading) {
  //   return <Loading />
  // }

  const displayOrders = activeTab === 'incomplete' ? mappedIncompleteProducts : completedOrders

  return (
    <div className="orders-page">
      {/* Header */}
      <div className="orders-header">
        <div className="orders-header-inner">
          <button onClick={() => router.back()} className="back-btn">
            <ChevronLeft size={22} />
          </button>
          <h1 className="orders-title">My Orders</h1>
          <button
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="refresh-btn"
          >
            <RefreshCw size={18} className={refreshing ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="orders-tabs">
        <button
          className={`tab-button ${activeTab === 'incomplete' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('incomplete')}
        >
          Incomplete ({mappedIncompleteProducts.length})

        </button>
        <button
          className={`tab-button ${activeTab === 'complete' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('complete')}
        >
          Complete ({completedOrders.length})
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button onClick={() => fetchOrders()}>Retry</button>
        </div>
      )}

      {/* Orders List */}
      <div className="orders-container">
        <div className="orders-list">
          {displayOrders.length === 0 ? (
            <div className="empty-state">
              <Package size={52} className="empty-icon" />
              <p className="empty-title">
                {activeTab === 'incomplete' ? 'No incomplete orders' : 'No completed orders'}
              </p>
              <p className="empty-sub">
                {activeTab === 'incomplete'
                  ? 'Grab a task to start an order'
                  : 'Submit tasks to see them here'}
              </p>
            </div>
          ) : (
            displayOrders.map((order) => {
              const isComplete = order.status === 'completed'
              return (
                <div
                  key={order._id?.toString() || order.taskId}
                  className={`order-card ${isComplete ? 'complete-card' : 'incomplete-card'}`}
                >
                  {/* Order Header */}
                  <div className="order-header">
                    <span className="order-number">
                      Order {formatId(order._id)}
                    </span>
                    {isComplete ? (
                      <span className="status-badge badge-complete">
                        <CheckCircle size={12} style={{ marginRight: 4 }} />
                        Completed
                      </span>
                    ) : (
                      <span className="status-badge badge-pending">
                        <Clock size={12} style={{ marginRight: 4 }} />
                        Pending
                      </span>
                    )}
                  </div>

                  {/* Products */}
                  <div className="products-list">
                    {(order.products || []).map((product, idx) => (
                      <div key={idx} className="product-row">
                        <div className="product-image-wrapper">
                          {product.image && !product.image.includes('placeholder') ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="product-image"
                              onError={(e) => { e.target.style.display = 'none' }}
                            />
                          ) : (
                            <div className="product-image-placeholder">
                              <Package size={22} />
                            </div>
                          )}
                        </div>
                        <div className="product-info">
                          <p className="product-name">{product.name || 'Product'}</p>
                          <p className="product-price">
                            {Number(product.unitPrice || 0).toFixed(2)} USDT
                            {product.quantity > 1 ? ` × ${product.quantity}` : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Details */}
                  <div className="order-details">
                    <div className="detail-row">
                      <span className="detail-label">Transaction Time</span>
                      <span className="detail-value">{formatDate(order.completedAt || order.createdAt)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Order Amount</span>
                      <span className="detail-value">{Number(order.orderAmount || 0).toFixed(4)} USDT</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Commission</span>
                      <span className="detail-value commission-value">
                        +{Number(order.commission || 0).toFixed(4)} USDT
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Expected Income</span>
                      <span className="detail-value expected-income">
                        {(Number(order.orderAmount || 0) + Number(order.commission || 0)).toFixed(4)} USDT
                      </span>
                    </div>
                    {isComplete && order.balanceAfter !== undefined && (
                      <div className="detail-row">
                        <span className="detail-label">Balance After</span>
                        <span className="detail-value">{Number(order.balanceAfter).toFixed(4)} USDT</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      <BottomNavbar />

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 0.8s linear infinite;
        }

        .orders-page {
          min-height: 100vh;
          background: var(--bg-main);
          padding-bottom: 6rem;
        }

        .orders-header {
          background: var(--bg-card);
          box-shadow: var(--shadow-sm);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .orders-header-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.875rem 1rem;
        }

        .back-btn, .refresh-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.375rem;
          border-radius: 50%;
          transition: background 0.2s;
        }
        .back-btn:hover, .refresh-btn:hover {
          background: var(--bg-hover);
        }

        .orders-title {
          font-size: 1.125rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .orders-tabs {
          display: flex;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: var(--bg-card);
          border-bottom: 1px solid var(--border-light);
          position: sticky;
          top: 3.25rem;
          z-index: 9;
        }

        .tab-button {
          flex: 1;
          padding: 0.5rem 0.75rem;
          border: none;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
          background: var(--bg-hover);
          color: var(--text-secondary);
        }

        .tab-active {
          background: var(--color-primary);
          color: #fff;
        }

        .orders-container {
          padding: 1rem;
        }

        .orders-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .order-card {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          padding: 1rem;
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--border-light);
        }

        .complete-card {
          border-left: 3px solid #22c55e;
        }
        .incomplete-card {
          border-left: 3px solid #f59e0b;
        }

        .order-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid var(--border-light);
        }

        .order-number {
          font-weight: 700;
          color: var(--text-primary);
          font-size: 0.875rem;
          font-family: monospace;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.2rem 0.6rem;
          border-radius: var(--radius-full);
          font-size: 0.7rem;
          font-weight: 600;
        }

        .badge-complete {
          background: #dcfce7;
          color: #16a34a;
        }
        .badge-pending {
          background: #fef9c3;
          color: #a16207;
        }

        .products-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .product-row {
          display: flex;
          gap: 0.75rem;
          align-items: center;
          padding: 0.5rem;
          background: var(--bg-hover);
          border-radius: var(--radius-md);
        }

        .product-image-wrapper {
          flex-shrink: 0;
          width: 52px;
          height: 52px;
          border-radius: var(--radius-md);
          overflow: hidden;
          background: var(--bg-main);
        }

        .product-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .product-image-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          opacity: 0.4;
        }

        .product-info {
          flex: 1;
        }

        .product-name {
          font-weight: 600;
          color: var(--text-primary);
          margin: 0 0 0.2rem 0;
          font-size: 0.875rem;
          line-height: 1.3;
        }

        .product-price {
          color: var(--text-secondary);
          margin: 0;
          font-size: 0.75rem;
        }

        .order-details {
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
          padding-top: 0.75rem;
          border-top: 1px solid var(--border-light);
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .detail-label {
          color: var(--text-secondary);
          font-size: 0.8rem;
        }

        .detail-value {
          color: var(--text-primary);
          font-weight: 600;
          font-size: 0.8rem;
        }

        .commission-value {
          color: #22c55e;
        }

        .expected-income {
          color: #f59e0b;
          font-weight: 700;
          font-size: 0.875rem;
        }

        .error-banner {
          margin: 0.75rem 1rem;
          padding: 0.75rem 1rem;
          background: #fee2e2;
          border: 1px solid #fca5a5;
          border-radius: var(--radius-md);
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #dc2626;
          font-size: 0.875rem;
        }
        .error-banner button {
          background: #dc2626;
          color: #fff;
          border: none;
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-md);
          font-size: 0.8rem;
          cursor: pointer;
        }

        .empty-state {
          text-align: center;
          padding: 3rem 1rem;
          color: var(--text-secondary);
        }
        .empty-icon {
          margin: 0 auto 1rem;
          opacity: 0.2;
        }
        .empty-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-primary);
          margin: 0 0 0.4rem;
        }
        .empty-sub {
          font-size: 0.8rem;
          margin: 0;
        }
      `}</style>
    </div>
  )
}

export default function OrderPage() {
  return (
    <Suspense fallback={<Loading />}>
      <OrderContent />
    </Suspense>
  )
}
