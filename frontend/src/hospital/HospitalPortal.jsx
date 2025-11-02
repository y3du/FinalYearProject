import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { Building2 as Hospital, ArrowLeft, UserPlus, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import IssueCredential from '../components/IssueCredential' // Import IssueCredential component
import ManageCredentials from '../components/ManageCredentials' // Import ManageCredentials component

function HospitalPortal() {
  const [activeTab, setActiveTab] = useState('setup')
  const [issuerAddress, setIssuerAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  // Setup Issuer
  const handleSetupIssuer = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await axios.post('/api/setup-issuer')
      setResult(response.data)
      if (response.data.issuer_address) {
        setIssuerAddress(response.data.issuer_address)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to setup issuer')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Hospital className="h-8 w-8 text-indigo-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Hospital Portal</h1>
                <p className="text-sm text-gray-600">Issue and manage credentials</p>
              </div>
            </div>
            <Link to="/" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Portals</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('setup')}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'setup'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <UserPlus className="h-5 w-5" />
                <span>Setup Issuer</span>
              </button>
              <button
                onClick={() => setActiveTab('issue')}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'issue'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <FileText className="h-5 w-5" />
                <span>Issue Credential</span>
              </button>
              <button
                onClick={() => setActiveTab('manage')}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'manage'
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <FileText className="h-5 w-5" />
                <span>Manage Credentials</span>
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'setup' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Setup Hospital Issuer</h2>
                  <p className="text-gray-600">
                    Register your hospital as a trusted issuer on the blockchain
                  </p>
                </div>

                <button
                  onClick={handleSetupIssuer}
                  disabled={loading}
                  className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Creating Issuer...</span>
                    </>
                  ) : (
                    <span>Create Hospital Issuer</span>
                  )}
                </button>

                {result && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-green-900 mb-2">
                          Hospital Registered Successfully!
                        </h3>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="font-medium text-green-800">Issuer Address:</span>
                            <code className="block mt-1 bg-white px-3 py-2 rounded border border-green-200 text-xs break-all">
                              {result.issuer_address}
                            </code>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-lg font-semibold text-red-900 mb-1">Error</h3>
                        <p className="text-sm text-red-700">{error}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'issue' && (
              <IssueCredential issuerAddress={issuerAddress} /> // Render IssueCredential component
            )}

            {activeTab === 'manage' && (
              <ManageCredentials issuerAddress={issuerAddress} /> // Render ManageCredentials component
            )}
          </div>
        </div>

        {/* Info Card */}
        {issuerAddress && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <p className="text-sm text-indigo-800">
              <span className="font-semibold">Current Issuer Address:</span>{' '}
              <code className="bg-white px-2 py-1 rounded text-xs">
                {issuerAddress}
              </code>
            </p>
          </div>
        )}
      </main>
    </div>
  )
}

export default HospitalPortal
