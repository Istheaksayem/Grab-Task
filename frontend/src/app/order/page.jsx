'use client'

import { useState } from 'react'
import Image from 'next/image'
import BottomNavbar from '@/components/BottomNavbar'

export default function OrderPage() {
  const [activeTab, setActiveTab] = useState('incomplete')
  
  // Sample orders data
  const [incompleteOrders, setIncompleteOrders] = useState([
    {
      id: 'ORD001',
      products: [
        {
          id: 1,
          name: 'Wireless Headphones',
          image: '/placeholder-product.jpg',
          unitPrice: 89.99,
          quantity: 2
        },
        {
          id: 2,
          name: 'Phone Case',
          image: '/placeholder-product.jpg',
          unitPrice: 19.99,
          quantity: 1
        }
      ],
      transactionTime: '2024-05-14 10:30:00',
      orderAmount: 199.97,
      commission: 7.99,
      expectedIncome: 207.96
    },
    {
      id: 'ORD002',
      products: [
        {
          id: 3,
          name: 'Smart Watch',
          image: '/placeholder-product.jpg',
          unitPrice: 299.99,
          quantity: 1
        }
      ],
      transactionTime: '2024-05-14 11:15:00',
      orderAmount: 299.99,
      commission: 11.99,
      expectedIncome: 311.98
    }
  ])

  const [completeOrders, setCompleteOrders] = useState([
    {
      id: 'ORD000',
      products: [
        {
          id: 4,
          name: 'Laptop Stand',
          image: '/placeholder-product.jpg',
          unitPrice: 49.99,
          quantity: 1
        }
      ],
      transactionTime: '2024-05-13 14:20:00',
      orderAmount: 49.99,
      commission: 1.99,
      expectedIncome: 51.98
    }
  ])

  const handleSubmitOrder = (orderId) => {
    const orderToSubmit = incompleteOrders.find(order => order.id === orderId)
    if (orderToSubmit) {
      setCompleteOrders([...completeOrders, orderToSubmit])
      setIncompleteOrders(incompleteOrders.filter(order => order.id !== orderId))
    }
  }

  return (
    <div className="orders-page">
      {/* Header */}
      <div className="orders-header">
        <h1 className="orders-title">My Orders</h1>
      </div>

      {/* Tabs */}
      <div className="orders-tabs">
        <button
          className={`tab-button ${activeTab === 'incomplete' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('incomplete')}
        >
          Incomplete ({incompleteOrders.length})
        </button>
        <button
          className={`tab-button ${activeTab === 'complete' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('complete')}
        >
          Complete ({completeOrders.length})
        </button>
      </div>

      {/* Orders List */}
      <div className="orders-container">
        {activeTab === 'incomplete' && (
          <div className="orders-list">
            {incompleteOrders.length === 0 ? (
              <div className="empty-state">
                <p>No incomplete orders</p>
              </div>
            ) : (
              incompleteOrders.map((order) => (
                <div key={order.id} className="order-card incomplete-card">
                  {/* Order Number */}
                  <div className="order-header">
                    <span className="order-number">Order: {order.id}</span>
                  </div>

                  {/* Products */}
                  <div className="products-list">
                    {order.products.map((product) => (
                      <div key={product.id} className="product-row">
                        <div className="product-image-wrapper">
                          <Image
                            src={product.image}
                            alt={product.name}
                            width={60}
                            height={60}
                            className="product-image"
                            onError={(e) => {
                              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="60" height="60"%3E%3Crect fill="%23ddd" width="60" height="60"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999"%3ENo Image%3C/text%3E%3C/svg%3E'
                            }}
                          />
                        </div>
                        <div className="product-info">
                          <p className="product-name">{product.name}</p>
                          <p className="product-price">
                            ${product.unitPrice.toFixed(2)} × {product.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Details */}
                  <div className="order-details">
                    <div className="detail-row">
                      <span className="detail-label">Transaction Time:</span>
                      <span className="detail-value">{order.transactionTime}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Order Amount:</span>
                      <span className="detail-value">${order.orderAmount.toFixed(2)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Commission:</span>
                      <span className="detail-value commission-value">${order.commission.toFixed(2)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Expected Income:</span>
                      <span className="detail-value expected-income">${order.expectedIncome.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    className="submit-order-btn"
                    onClick={() => handleSubmitOrder(order.id)}
                  >
                    Submit Order
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'complete' && (
          <div className="orders-list">
            {completeOrders.length === 0 ? (
              <div className="empty-state">
                <p>No completed orders</p>
              </div>
            ) : (
              completeOrders.map((order) => (
                <div key={order.id} className="order-card complete-card">
                  {/* Order Number */}
                  <div className="order-header">
                    <span className="order-number">Order: {order.id}</span>
                    <span className="status-badge">✓ Completed</span>
                  </div>

                  {/* Products - Combined Display */}
                  <div className="products-combined">
                    {order.products.map((product, index) => (
                      <div key={product.id} className="product-inline">
                        <div className="product-image-wrapper-small">
                          <Image
                            src={product.image}
                            alt={product.name}
                            width={50}
                            height={50}
                            className="product-image"
                            onError={(e) => {
                              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50"%3E%3Crect fill="%23ddd" width="50" height="50"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999"%3ENo%3C/text%3E%3C/svg%3E'
                            }}
                          />
                        </div>
                        <div className="product-info-inline">
                          <p className="product-name-small">{product.name}</p>
                          <p className="product-price-small">
                            ${product.unitPrice.toFixed(2)} × {product.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Details */}
                  <div className="order-details">
                    <div className="detail-row">
                      <span className="detail-label">Transaction Time:</span>
                      <span className="detail-value">{order.transactionTime}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Order Amount:</span>
                      <span className="detail-value">${order.orderAmount.toFixed(2)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Commission:</span>
                      <span className="detail-value commission-value">${order.commission.toFixed(2)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Expected Income:</span>
                      <span className="detail-value expected-income">${order.expectedIncome.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <BottomNavbar />

      <style jsx>{`
        .orders-page {
          min-height: 100vh;
          background: var(--bg-main);
          padding-bottom: 6rem;
        }

        .orders-header {
          background: var(--bg-card);
          padding: var(--spacing-lg);
          box-shadow: var(--shadow-sm);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .orders-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .orders-tabs {
          display: flex;
          gap: var(--spacing-sm);
          padding: var(--spacing-md);
          background: var(--bg-card);
          border-bottom: 1px solid var(--border-light);
          position: sticky;
          top: 4rem;
          z-index: 9;
        }

        .tab-button {
          flex: 1;
          padding: var(--spacing-sm) var(--spacing-md);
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
          color: var(--text-white);
        }

        .orders-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: var(--spacing-md);
        }

        .orders-list {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-md);
        }

        .order-card {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          padding: var(--spacing-lg);
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--border-light);
        }

        .order-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--spacing-md);
          padding-bottom: var(--spacing-sm);
          border-bottom: 1px solid var(--border-light);
        }

        .order-number {
          font-weight: 700;
          color: var(--text-primary);
          font-size: 1rem;
        }

        .status-badge {
          background: var(--color-success);
          color: var(--text-white);
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 600;
        }

        /* Incomplete Card - Products in Rows */
        .products-list {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-md);
          margin-bottom: var(--spacing-md);
        }

        .product-row {
          display: flex;
          gap: var(--spacing-md);
          align-items: center;
          padding: var(--spacing-sm);
          background: var(--bg-hover);
          border-radius: var(--radius-md);
        }

        .product-image-wrapper {
          flex-shrink: 0;
          width: 60px;
          height: 60px;
          border-radius: var(--radius-md);
          overflow: hidden;
          background: var(--bg-main);
        }

        .product-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .product-info {
          flex: 1;
        }

        .product-name {
          font-weight: 600;
          color: var(--text-primary);
          margin: 0 0 0.25rem 0;
          font-size: 0.875rem;
        }

        .product-price {
          color: var(--text-secondary);
          margin: 0;
          font-size: 0.75rem;
        }

        /* Complete Card - Products Combined */
        .products-combined {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-sm);
          margin-bottom: var(--spacing-md);
        }

        .product-inline {
          display: flex;
          gap: var(--spacing-sm);
          align-items: center;
        }

        .product-image-wrapper-small {
          flex-shrink: 0;
          width: 50px;
          height: 50px;
          border-radius: var(--radius-sm);
          overflow: hidden;
          background: var(--bg-main);
        }

        .product-info-inline {
          flex: 1;
        }

        .product-name-small {
          font-weight: 600;
          color: var(--text-primary);
          margin: 0 0 0.25rem 0;
          font-size: 0.8rem;
        }

        .product-price-small {
          color: var(--text-secondary);
          margin: 0;
          font-size: 0.7rem;
        }

        /* Order Details */
        .order-details {
          display: flex;
          flex-direction: column;
          gap: var(--spacing-sm);
          margin-top: var(--spacing-md);
          padding-top: var(--spacing-md);
          border-top: 1px solid var(--border-light);
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .detail-label {
          color: var(--text-secondary);
          font-size: 0.875rem;
        }

        .detail-value {
          color: var(--text-primary);
          font-weight: 600;
          font-size: 0.875rem;
        }

        .commission-value {
          color: var(--color-success);
        }

        .expected-income {
          color: var(--color-warning-dark);
          font-weight: 700;
          font-size: 1rem;
        }

        /* Submit Button */
        .submit-order-btn {
          width: 100%;
          margin-top: var(--spacing-md);
          padding: var(--spacing-md);
          background: var(--text-primary);
          color: var(--text-white);
          border: none;
          border-radius: var(--radius-md);
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .submit-order-btn:hover {
          opacity: 0.9;
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        .submit-order-btn:active {
          transform: translateY(0);
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: var(--spacing-xl);
          color: var(--text-secondary);
        }

        .empty-state p {
          font-size: 1rem;
          margin: 0;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .orders-header {
            padding: var(--spacing-md);
          }

          .orders-title {
            font-size: 1.25rem;
          }

          .order-card {
            padding: var(--spacing-md);
          }
        }
      `}</style>
    </div>
  )
}
