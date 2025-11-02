import { useState } from 'react'
import axios from 'axios'
import { Loader2, CheckCircle, AlertCircle, XCircle } from 'lucide-react'

function VerifyProof({ issuerAddress }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [selectedAttributes, setSelectedAttributes] = useState({
    patient_name: true,
    vaccine_type: true
  })

  const handleVerify = async () => {
    if (!issuerAddress) {
      setError('Please setup an issuer first')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    const attributesToReveal = Object.keys(selectedAttributes).filter(
      key => selectedAttributes[key]
    )

    try {
      const response = await axios.post('/api/verify-proof', {
        issuer_address: issuerAddress,
        attributes_to_reveal: attributesToReveal
      })
      setResult(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  const toggleAttribute = (attr) => {
    setSelectedAttributes(prev => ({
      ...prev,
      [attr]: !prev[attr]
    }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Verify Proof</h2>
        <p className="text-gray-600">
          Verify a credential with on-chain trust and cryptographic signature validation. Select which attributes to reveal.
        </p>
      </div>

      {!issuerAddress && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            ⚠️ Please setup an issuer first before verifying credentials.
          </p>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select Attributes to Reveal (Selective Disclosure)
          </label>
          <div className="space-y-2">
            <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAttributes.patient_name}
                onChange={() => toggleAttribute('patient_name')}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Patient Name</span>
            </label>
            <label className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAttributes.vaccine_type}
                onChange={() => toggleAttribute('vaccine_type')}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Vaccine Type</span>
            </label>
          </div>
        </div>

        <button
          onClick={handleVerify}
          disabled={loading || !issuerAddress}
          className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Verifying...</span>
            </>
          ) : (
            <span>Verify Credential</span>
          )}
        </button>
      </div>

      {/* Success Result */}
      {result && result.status === 'success' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-green-900 mb-2">
                ✓ Verification Successful!
              </h3>
              <div className="space-y-3 text-sm">
                <p className="text-green-700 font-medium">{result.message}</p>
                <div className="bg-white p-4 rounded border border-green-200">
                  <p className="font-medium text-gray-700 mb-2">Revealed Attributes:</p>
                  <div className="space-y-2">
                    {Object.entries(result.proof).map(([key, value]) => (
                      <div key={key} className="flex items-start">
                        <span className="font-medium text-gray-600 min-w-[120px]">
                          {key.replace('_', ' ').charAt(0).toUpperCase() + key.replace('_', ' ').slice(1)}:
                        </span>
                        <span className="text-gray-900">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-start space-x-2 text-green-700 bg-green-100 p-3 rounded">
                  <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-semibold">Verification Checks Passed:</p>
                    <ul className="list-disc list-inside mt-1 space-y-1">
                      <li>On-chain issuer trust verified</li>
                      <li>Cryptographic signature validated</li>
                      <li>Credential integrity confirmed</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <XCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-semibold text-red-900 mb-1">Verification Failed</h3>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default VerifyProof
