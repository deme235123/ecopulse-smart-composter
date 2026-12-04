import { useEffect, useState } from 'react'
import ResourceAdmin from './ResourceAdmin'
import LoginForm from './LoginForm'
import Dashboard from './Dashboard'
import { getToken, clearToken, authFetch } from './auth'

const API_URL = import.meta.env.VITE_API_URL

const PLATFORMS = ['PC', 'PS5', 'PS4', 'Xbox Series X|S', 'Nintendo Switch', 'Mobile', 'Multi']

// ---- Each student edits this part: names of THEIR models and fields ----
const productFields = [
	{ name: 'title', label: 'Game Title', type: 'text' },
	{ name: 'description', label: 'Description', type: 'textarea' },
	{
		name: 'platform',
		label: 'Platform',
		type: 'select',
		options: PLATFORMS,
		default: 'PC',
	},
	{ name: 'genre', label: 'Genre', type: 'text' },
	{ name: 'releaseYear', label: 'Release Year', type: 'number' },
	{ name: 'developer', label: 'Developer', type: 'text' },
	{ name: 'publisher', label: 'Publisher', type: 'text' },
	{ name: 'ageRating', label: 'Age Rating', type: 'text', default: 'PEGI 12' },
	{ name: 'price', label: 'Price ($)', type: 'number' },
	{ name: 'stock', label: 'Stock', type: 'number' },
	{ name: 'category', label: 'Category', type: 'select', optionsFrom: 'categories', optionLabel: 'name' },
	{ name: 'isDigital', label: 'Digital Key / Download', type: 'checkbox', default: true },
	{ name: 'images', label: 'Cover / Screenshots', type: 'images' },
	{ name: 'isActive', label: 'Active', type: 'checkbox', default: true },
]

// The filter bar above the games list (names match the ?query names of the API)
const productFilters = [
	{ name: 'category', label: 'Category', optionsFrom: 'categories', optionLabel: 'name' },
	{
		name: 'platform',
		label: 'Platform',
		options: PLATFORMS.map((p) => ({ value: p, label: p })),
	},
	{ name: 'genre', label: 'Genre', type: 'text' },
	{ name: 'releaseYear', label: 'Year', type: 'number' },
	{
		name: 'inStock',
		label: 'Stock',
		options: [
			{ value: 'true', label: 'In stock' },
			{ value: 'false', label: 'Out of stock' },
		],
	},
	{
		name: 'active',
		label: 'Status',
		options: [
			{ value: 'true', label: 'Active' },
			{ value: 'false', label: 'Hidden' },
		],
	},
	{ name: 'minPrice', label: 'Min price', type: 'number' },
	{ name: 'maxPrice', label: 'Max price', type: 'number' },
	{
		name: 'sort',
		label: 'Sort',
		allLabel: 'Newest first',
		options: [
			{ value: 'oldest', label: 'Oldest first' },
			{ value: 'release', label: 'Release year' },
			{ value: 'price-asc', label: 'Price: low to high' },
			{ value: 'price-desc', label: 'Price: high to low' },
			{ value: 'title', label: 'Title A to Z' },
		],
	},
]

const productColumns = [
	{ key: 'title', label: 'Game' },
	{ key: 'platform', label: 'Platform' },
	{ key: 'genre', label: 'Genre' },
	{ key: 'releaseYear', label: 'Year' },
	{ key: 'price', label: 'Price' },
	{ key: 'stock', label: 'Stock' },
	{ key: 'category', label: 'Category', render: (p) => p.category?.name },
	{ key: 'images', label: 'Cover', render: (p) => p.images?.[0] && <img src={p.images[0].url} alt="" width="48" /> },
]

const categoryFields = [
	{ name: 'name', type: 'text' },
	{ name: 'slug', type: 'text' },
	{ name: 'description', type: 'text' },
	{ name: 'parent', type: 'select', optionsFrom: 'categories', optionLabel: 'name' },
]
const categoryColumns = [
	{ key: 'name' },
	{ key: 'slug' },
	{ key: 'description' },
	{ key: 'parent', render: (c) => c.parent?.name },
]

const userFields = [
	{ name: 'name', type: 'text' },
	{ name: 'email', type: 'email' },
	{ name: 'password', type: 'password' }, // only used when creating
	{ name: 'isBlocked', type: 'checkbox', default: false },
]
const userColumns = [{ key: 'name' }, { key: 'email' }, { key: 'role' }, { key: 'isBlocked', label: 'blocked' }]

// An extra button on every user row: make admin or make customer
async function toggleRole(user) {
	const role = user.role === 'admin' ? 'customer' : 'admin'
	const res = await authFetch(`${API_URL}/api/users/${user._id}/role`, {
		method: 'PATCH',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ role }),
	})
	const data = await res.json()
	if (!res.ok) throw new Error(data.message || 'Could not change the role')
}
const userActions = [{ name: 'role', label: (u) => (u.role === 'admin' ? 'Make customer' : 'Make admin'), onClick: toggleRole }]
// -------------------------------------------------------------------------

export default function AdminPage() {
	const [tab, setTab] = useState('dashboard')
	const [loggedIn, setLoggedIn] = useState(() => Boolean(getToken()))

	// authFetch sends a "logout" event when the server answers 401 (for example, the token expired)
	useEffect(() => {
		const onLogout = () => setLoggedIn(false)
		window.addEventListener('logout', onLogout)
		return () => window.removeEventListener('logout', onLogout)
	}, [])

	function logout() {
		clearToken()
		setLoggedIn(false)
	}

	if (!loggedIn) return <LoginForm onLogin={() => setLoggedIn(true)} />

	return (
		<div>
			<nav style={{ display: 'flex', gap: 8 }}>
				<button onClick={() => setTab('dashboard')}>Dashboard</button>
				<button onClick={() => setTab('products')}>Games</button>
				<button onClick={() => setTab('categories')}>Categories</button>
				<button onClick={() => setTab('users')}>Users</button>
				<button onClick={logout} style={{ marginLeft: 'auto' }}>Log out</button>
			</nav>
			{tab === 'dashboard' && <Dashboard />}
			{tab === 'products' && (
				<ResourceAdmin
					resource="products"
					title="Games"
					fields={productFields}
					columns={productColumns}
					searchable
					filters={productFilters}
				/>
			)}
			{tab === 'categories' && (
				<ResourceAdmin resource="categories" title="Categories" fields={categoryFields} columns={categoryColumns} />
			)}
			{tab === 'users' && (
				<ResourceAdmin
					resource="users"
					title="Users"
					fields={userFields}
					columns={userColumns}
					searchable
					rowActions={userActions}
				/>
			)}
		</div>
	)
}