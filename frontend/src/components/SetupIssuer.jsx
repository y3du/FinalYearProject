import { useState } from 'react'
import axios from 'axios'
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react'

function SetupIssuer({ onIssuerCreated }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const handleSetupIssuer = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await axios.post('/api/setup-issuer')
      setResult(response.data)
      if (response.data.issuer_address) {
        onIssuerCreated(response.data.issuer_address)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to setup issuer')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Setup Issuer</h2>
        <p className="text-gray-600">
          Create and register a new issuer on the blockchain. This issuer will be able to issue verifiable credentials.
        </p>
      </div>

      <button
        onClick={handleSetupIssuer}
        disabled={loading}
        className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Creating Issuer...</span>
          </>
        ) : (
          <span>Create New Issuer</span>
        )}
      </button>

      {/* Success Result */}
      {result && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-green-900 mb-2">
                Issuer Created Successfully!
              </h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium text-green-800">Issuer Address:</span>
                  <code className="block mt-1 bg-white px-3 py-2 rounded border border-green-200 text-xs break-all">
                    {result.issuer_address}
                  </code>
                </div>
                <div>
                  <span className="font-medium text-green-800">Transaction Hash:</span>
                  <code className="block mt-1 bg-white px-3 py-2 rounded border border-green-200 text-xs break-all">
                    {result.transactionHash}
                  </code>
                </div>
                <p className="text-green-700 mt-3">{result.message}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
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
  )
}

export default SetupIssuer
