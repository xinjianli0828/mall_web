import { Routes, Route } from 'react-router-dom'
import { AppProvider } from './contexts/AppContext'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import OrderConfirm from './pages/OrderConfirm'
import MyOrders from './pages/MyOrders'
import OrderDetail from './pages/OrderDetail'
import MyComments from './pages/MyComments'
import AdminOrders from './pages/AdminOrders'
import Login from './pages/Login'
import Register from './pages/Register'
import MyAddress from './pages/MyAddress'
import MyCoupons from './pages/MyCoupons'
import Profile from './pages/Profile'
import MyFootprint from './pages/MyFootprint'
import MyFavorites from './pages/MyFavorites'
import NoticeList from './pages/NoticeList'
import SecKillList from './pages/SecKillList'
import CouponReceive from './pages/CouponReceive'
import AdminDashboard from './pages/admin/Dashboard'
import GoodsManage from './pages/admin/GoodsManage'
import UserManage from './pages/admin/UserManage'
import CouponManage from './pages/admin/CouponManage'
import CommentManage from './pages/admin/CommentManage'
import SeckillManage from './pages/admin/SeckillManage'
import MessageManage from './pages/admin/MessageManage'

function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/order/confirm" element={<OrderConfirm />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/order/:id" element={<OrderDetail />} />
        <Route path="/comments" element={<MyComments />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/address" element={<MyAddress />} />
        <Route path="/coupons" element={<MyCoupons />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/footprint" element={<MyFootprint />} />
        <Route path="/favorites" element={<MyFavorites />} />
        <Route path="/notices" element={<NoticeList />} />
        <Route path="/sec-kill" element={<SecKillList />} />
        <Route path="/coupon-receive" element={<CouponReceive />} />
        {/* 管理员路由 */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/goods" element={<GoodsManage />} />
        <Route path="/admin/users" element={<UserManage />} />
        <Route path="/admin/coupons" element={<CouponManage />} />
        <Route path="/admin/comments" element={<CommentManage />} />
        <Route path="/admin/seckill" element={<SeckillManage />} />
        <Route path="/admin/messages" element={<MessageManage />} />
      </Routes>
    </AppProvider>
  )
}

export default App