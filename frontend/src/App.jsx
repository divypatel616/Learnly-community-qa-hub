import { Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Navbar from './components/Navbar'
import Starfield from './components/Starfield'
import AIChatbot from './components/AIChatbot'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import AskQuestion from './pages/AskQuestion'
import QuestionDetail from './pages/QuestionDetail'
import EditQuestion from './pages/EditQuestion'
import EditAnswer from './pages/EditAnswer'
import Profile from './pages/Profile'

function App() {
  return (
    <div className="app">
      <Starfield />
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/ask-question" element={<ProtectedRoute><AskQuestion /></ProtectedRoute>} />
          <Route path="/questions/:id" element={<QuestionDetail />} />
          <Route path="/edit-question/:id" element={<ProtectedRoute><EditQuestion /></ProtectedRoute>} />
          <Route path="/edit-answer/:id" element={<ProtectedRoute><EditAnswer /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        </Routes>
      </main>
      <AIChatbot />
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        toastStyle={{
          background: 'rgba(15, 20, 40, 0.95)',
          border: '1px solid rgba(124, 58, 237, 0.3)',
          backdropFilter: 'blur(20px)',
          borderRadius: '12px',
          color: '#E2E8F0'
        }}
      />
    </div>
  )
}

export default App