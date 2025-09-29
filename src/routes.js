// src/routes.js
import React from 'react'
import PrivateRoute from './components/PrivateRoute'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Members = React.lazy(() => import('./views/members/Members'))
const Subscription = React.lazy(() => import('./views/subscription/Subscription'))

// wrappers that are valid components (not JSX literals)
const DashboardProtected = () => (
  <PrivateRoute>
    <Dashboard />
  </PrivateRoute>
)

const MembersProtected = () => (
  <PrivateRoute>
    <Members />
  </PrivateRoute>
)

const SubscriptionProtected = () => (
  <PrivateRoute>
    <Subscription />
  </PrivateRoute>
)

const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: DashboardProtected },
  { path: '/members', name: 'Members', element: MembersProtected },
  { path: '/subscription', name: 'Subscription', element: SubscriptionProtected }
]
export default routes
