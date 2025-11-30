import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import logo from 'C:/Users/Mohamed Amir/Downloads/front/src/assets/loogo.png';

const Dashboard = () => {
    const [item, setItem] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        deliveryEstimate: ''
    });
    const [categories, setCategories] = useState([]);
    const [orders, setOrders] = useState([]);
    const [items, setItems] = useState([]);
    const [image, setImage] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState(null);  // Track selected category
    const token = localStorage.getItem('token');
    const navigate = useNavigate();

    const config = { headers: { Authorization: `Bearer ${token}` } };

    useEffect(() => {
        if (!token) {
            navigate('/login');
            return;
        }
        fetchCategories();
        fetchOrders();
        fetchItems();
    }, [token, navigate, selectedCategory]);  // Re-fetch items when category changes

    const fetchCategories = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/items/categories', config);
            setCategories(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchOrders = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/orders', config);
            setOrders(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchItems = async () => {
        try {
            let url = 'http://localhost:5000/api/items';
            if (selectedCategory) {
                url += `?category=${encodeURIComponent(selectedCategory)}`;
            }
            const res = await axios.get(url, config);
            setItems(res.data);
        } catch (err) {
            console.error('Failed to fetch items:', err);
        }
    };

    const handleInputChange = (e) => {
        setItem({ ...item, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        setImage(e.target.files[0]);
    };

    const handleListItem = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('name', item.name);
            formData.append('description', item.description);
            formData.append('price', item.price);
            formData.append('category', item.category);
            formData.append('deliveryEstimate', item.deliveryEstimate);
            if (image) formData.append('image', image);

            await axios.post('http://localhost:5000/api/items/list', formData, {
                headers: {
                    ...config.headers,
                    'Content-Type': 'multipart/form-data'
                }
            });
            alert('Item listed successfully');
            setItem({ name: '', description: '', price: '', category: '', deliveryEstimate: '' });
            setImage(null);
            fetchCategories();
            fetchItems();
        } catch (err) {
            alert('Failed to list item: ' + (err.response?.data?.error || 'Unknown error'));
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status }, config);
            fetchOrders();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    const handleFlagBuyer = async (id) => {
        try {
            await axios.put(`http://localhost:5000/api/orders/${id}/flag`, {}, config);
            fetchOrders();
        } catch (err) {
            alert('Failed to flag buyer');
        }
    };

    const handleDeleteItem = async (id) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/items/${id}`, config);
            alert('Item deleted');
            fetchItems();
            fetchCategories();
        } catch (err) {
            alert('Failed to delete item: ' + (err.response?.data?.error || 'Unknown error'));
        }
    };

    const handleCategoryClick = (cat) => {
        const newCategory = selectedCategory === cat ? null : cat;
        setSelectedCategory(newCategory);
        // fetchItems called via useEffect dependency
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            {/* Centered logo and welcome text */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                marginTop: '20px',
                marginBottom: '20px'
            }}>
                <img
                    src={logo}
                    alt="Logo"
                    style={{
                        width: '200px',  // Increased size—adjust as needed
                        height: 'auto'
                    }}
                />
                <h1 style={{
                    fontSize: '2em',  // Large text
                    color: 'blue',    // Suitable color—change if desired
                    marginTop: '10px'
                }}>
                    Welcome to our website !
                </h1>
            </div>

            <button className="logout-btn" onClick={handleLogout}>Logout</button>

            <form className="item-form" onSubmit={handleListItem}>
                <h2>List New Item</h2>
                <input type="text" name="name" value={item.name} onChange={handleInputChange} placeholder="Item Name" required />
                <input type="text" name="description" value={item.description} onChange={handleInputChange} placeholder="Description" />
                <input type="number" name="price" value={item.price} onChange={handleInputChange} placeholder="Price" required />
                <input type="text" name="category" value={item.category} onChange={handleInputChange} placeholder="Category (e.g., Electronics)" required />
                <input type="text" name="deliveryEstimate" value={item.deliveryEstimate} onChange={handleInputChange} placeholder="Delivery Estimate (e.g., 2-3 days)" required />
                <input type="file" onChange={handleImageChange} accept="image/*" />
                <button type="submit">List Item</button>
            </form>

            <div className="category-section">
                <h2>Your Categories</h2>
                <ul className="category-list">
                    {categories.map((cat, index) => (
                        <li
                            key={index}
                            onClick={() => handleCategoryClick(cat)}
                            style={{ cursor: 'pointer' }}
                            className={selectedCategory === cat ? 'selected' : ''}
                        >
                            {cat}
                        </li>
                    ))}
                </ul>
                {selectedCategory && <button className="show-all-btn" onClick={() => handleCategoryClick(selectedCategory)}>Show All Items</button>}
            </div>

            <div className="items-section">
                <h2>Your Listed Items {selectedCategory ? `(in ${selectedCategory})` : ''}</h2>
                {items.length === 0 ? (
                    <p className="no-items">No items listed yet.</p>
                ) : (
                    <ul className="items-list">
                        {items.map((it) => (
                            <li key={it._id} className="item-card">
                                {it.imageUrl && <img src={`http://localhost:5000${it.imageUrl}`} alt={it.name} />}
                                <h3>{it.name}</h3>
                                <p>Description: {it.description}</p>
                                <p>Price: ${it.price}</p>
                                <p>Category: {it.category}</p>
                                <p>Delivery Estimate: {it.deliveryEstimate}</p>
                                <button onClick={() => handleDeleteItem(it._id)}>Delete</button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="orders-section">
                <h2>Your Orders</h2>
                {orders.length === 0 ? (
                    <p className="no-items">No orders yet. (Add test orders via MongoDB Compass for now.)</p>
                ) : (
                    orders.map((order) => (
                        <div key={order._id} className="order-card">
                            <p>Order ID: {order._id}</p>
                            <p>Buyer ID: {order.buyerId}</p>
                            <p>Status: {order.status}</p>
                            <p>Items: {order.items.map((i) => `${i.quantity}x Item ${i.itemId}`).join(', ')}</p>
                            <p>Flagged: {order.flaggedBySeller ? 'Yes' : 'No'}</p>
                            <button onClick={() => handleUpdateStatus(order._id, 'Shipped')}>Mark as Shipped</button>
                            <button onClick={() => handleUpdateStatus(order._id, 'Delivered')}>Mark as Delivered</button>
                            <button onClick={() => handleUpdateStatus(order._id, 'Cancelled')}>Cancel Order</button>
                            <button onClick={() => handleFlagBuyer(order._id)}>Flag Buyer</button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Dashboard;