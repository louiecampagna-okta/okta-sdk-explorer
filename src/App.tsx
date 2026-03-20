import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from '@/components/Layout'
import Home from '@/pages/Home'
import SDKDetail from '@/pages/SDKDetail'
import OAuthCallback from '@/pages/OAuthCallback'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Callback is outside Layout so it renders clean during redirect */}
        <Route path="/login/callback" element={<OAuthCallback />} />
        <Route
          path="*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/sdk/:sdkId" element={<SDKDetail />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
