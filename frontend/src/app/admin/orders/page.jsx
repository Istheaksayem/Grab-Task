'use client';

import { useState } from 'react';
import {
    Search,
    Download,
    CheckCircle,
    XCircle,
    Clock,
    Eye,
    MoreVertical,
} from 'lucide-react';

export default function OrderManagement() {
    const [activeTab, setActiveTab] = useState('all');

    const orders = [
        {
            id: '#ORD-1234',
            user: 'John Doe',
            amount: '₹450',
            commission: '₹45',
            status: 'completed',
            taskType: 'Product Review',
            date: '2024-05-04 10:30 AM',
        },
        {
            id: '#ORD-1235',
            user: 'Jane Smith',
            amount: '₹320',
            commission: '₹32',
            status: 'pending',
            taskType: 'Survey',
            date: '2024-05-04 11:15 AM',
        },
        {
            id: '#ORD-1236',
            user: 'Mike Johnson',
            amount: '₹580',
            commission: '₹58',
            status: 'frozen',
            taskType: 'App Testing',
            date: '2024-05-04 09:45 AM',
        },
        {
            id: '#ORD-1237',
            user: 'Sarah Williams',
            amount: '₹410',
            commission: '₹41',
            status: 'completed',
            taskType: 'Data Entry',
            date: '2024-05-03 04:20 PM',
        },
        {
            id: '#ORD-1238',
            user: 'David Brown',
            amount: '₹290',
            commission: '₹29',
            status: 'cancelled',
            taskType: 'Product Review',
            date: '2024-05-03 02:10 PM',
        },
    ];

    const tabs = [
        { id: 'all', label: 'All Orders', count: 8234 },
        { id: 'pending', label: 'Pending', count: 145 },
        { id: 'completed', label: 'Completed', count: 7892 },
        { id: 'frozen', label: 'Frozen', count: 87 },
        { id: 'cancelled', label: 'Cancelled', count: 110 },
    ];

    const getStatusBadge = (status) => {
        const badges = {
            completed: 'badge-status-success',
            pending: 'badge-status-pending',
            frozen: 'badge-warning',
            cancelled: 'badge-status-failed',
        };
        return badges[status] || 'badge-secondary';
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed':
                return <CheckCircle size={18} className="text-green-500" />;
            case 'pending':
                return <Clock size={18} className="text-yellow-500" />;
            case 'frozen':
                return <Clock size={18} className="text-orange-500" />;
            case 'cancelled':
                return <XCircle size={18} className="text-red-500" />;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
                    <p className="text-gray-500 mt-1">Track and manage all orders</p>
                </div>
                <button className="btn btn-gradient-primary flex items-center gap-2">
                    <Download size={18} />
                    Export Orders
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="card bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                    <p className="text-sm opacity-90">Total Orders</p>
                    <h3 className="text-3xl font-bold mt-1">8,234</h3>
                </div>
                <div className="card bg-gradient-to-br from-green-500 to-teal-500 text-white">
                    <p className="text-sm opacity-90">Completed</p>
                    <h3 className="text-3xl font-bold mt-1">7,892</h3>
                </div>
                <div className="card bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
                    <p className="text-sm opacity-90">Pending</p>
                    <h3 className="text-3xl font-bold mt-1">145</h3>
                </div>
                <div className="card bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                    <p className="text-sm opacity-90">Total Revenue</p>
                    <h3 className="text-3xl font-bold mt-1">₹3.2L</h3>
                </div>
            </div>

            {/* Tabs */}
            <div className="card">
                <div className="flex gap-2 border-b border-gray-200 pb-4">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${activeTab === tab.id
                                ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                                : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {tab.label}
                            <span className="ml-2 text-xs opacity-75">({tab.count})</span>
                        </button>
                    ))}
                </div>

                {/* Search and Filters */}
                <div className="flex flex-col md:flex-row gap-4 mt-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by order ID, user, or task type..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                    </div>
                    <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option>All Task Types</option>
                        <option>Product Review</option>
                        <option>Survey</option>
                        <option>App Testing</option>
                        <option>Data Entry</option>
                    </select>
                    <input
                        type="date"
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                </div>
            </div>

            {/* Orders Table */}
            <div className="card">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                                    Order ID
                                </th>
                                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">User</th>
                                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                                    Task Type
                                </th>
                                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Amount</th>
                                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">
                                    Commission
                                </th>
                                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Status</th>
                                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Date</th>
                                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-700">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr
                                    key={order.id}
                                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                                >
                                    <td className="py-4 px-4">
                                        <span className="font-mono text-sm font-semibold text-purple-600">
                                            {order.id}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                                                {order.user.charAt(0)}
                                            </div>
                                            <span className="font-medium text-gray-900">{order.user}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 text-sm text-gray-700">{order.taskType}</td>
                                    <td className="py-4 px-4 font-semibold text-gray-900">{order.amount}</td>
                                    <td className="py-4 px-4 font-semibold text-green-600">{order.commission}</td>
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-2">
                                            {getStatusIcon(order.status)}
                                            <span className={`badge ${getStatusBadge(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 text-sm text-gray-600">{order.date}</td>
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="View Details"
                                            >
                                                <Eye size={18} className="text-blue-600" />
                                            </button>
                                            <button
                                                className="p-2 hover:bg-green-50 rounded-lg transition-colors"
                                                title="Force Complete"
                                            >
                                                <CheckCircle size={18} className="text-green-600" />
                                            </button>
                                            <button
                                                className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Cancel Order"
                                            >
                                                <XCircle size={18} className="text-red-600" />
                                            </button>
                                            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                                                <MoreVertical size={18} className="text-gray-600" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">Showing 1 to 5 of 8,234 orders</p>
                    <div className="flex gap-2">
                        <button className="btn btn-outline-secondary btn-sm">Previous</button>
                        <button className="btn btn-primary btn-sm">1</button>
                        <button className="btn btn-outline-secondary btn-sm">2</button>
                        <button className="btn btn-outline-secondary btn-sm">3</button>
                        <button className="btn btn-outline-secondary btn-sm">Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
