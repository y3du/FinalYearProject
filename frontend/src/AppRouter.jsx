import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { Building2 as Hospital, Smartphone, ScanLine } from 'lucide-react'
import HospitalPortal from './hospital/HospitalPortal'
import PatientPortal from './patient/PatientPortal'
import VerifierPortal from './verifier/VerifierPortal'

function AppRouter() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PortalSelector />} />
        <Route path="/hospital/*" element={<HospitalPortal />} />
        <Route path="/patient/*" element={<PatientPortal />} />
        <Route path="/verifier/*" element={<VerifierPortal />} />
      </Routes>
    </Router>
  )
}

function PortalSelector() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Verifiable Credentials System
          </h1>
          <p className="text-lg text-gray-600">
            Select your portal to continue
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Hospital Portal */}
          <Link to="/hospital" className="block">
            <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-indigo-500">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="p-4 bg-indigo-100 rounded-full">
                  <Hospital className="h-12 w-12 text-indigo-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Hospital</h2>
                <p className="text-gray-600">
                  Issue and manage verifiable credentials for patients
                </p>
                <span className="text-sm text-indigo-600 font-medium">
                  Desktop Interface →
                </span>
              </div>
            </div>
          </Link>

          {/* Patient Portal */}
          <Link to="/patient" className="block">
            <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-green-500">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="p-4 bg-green-100 rounded-full">
                  <Smartphone className="h-12 w-12 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Patient</h2>
                <p className="text-gray-600">
                  View your credentials and generate QR codes
                </p>
                <span className="text-sm text-green-600 font-medium">
                  Mobile Interface →
                </span>
              </div>
            </div>
          </Link>

          {/* Verifier Portal */}
          <Link to="/verifier" className="block">
            <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-purple-500">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="p-4 bg-purple-100 rounded-full">
                  <ScanLine className="h-12 w-12 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Verifier</h2>
                <p className="text-gray-600">
                  Scan and verify patient credentials
                </p>
                <span className="text-sm text-purple-600 font-medium">
                  Mobile Interface →
                </span>
              </div>
            </div>
          </Link>
        </div>

        <div className="mt-12 text-center text-sm text-gray-500">
          <p>Blockchain-powered Verifiable Credentials System</p>
        </div>
      </div>
    </div>
  )
}

export default AppRouter
