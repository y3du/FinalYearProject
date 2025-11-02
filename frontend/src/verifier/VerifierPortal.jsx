import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { ScanLine, ArrowLeft, Loader2, CheckCircle, XCircle, AlertCircle, FileText } from 'lucide-react'

function VerifierPortal() {
  const [qrInput, setQrInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [scanMode, setScanMode] = useState('manual') // 'manual' or 'camera'

  const handleVerifyQR = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      // Parse QR data
      let qrData
      try {
        qrData = JSON.parse(qrInput)
      } catch (parseError) {
        setError('Invalid QR code format. Please scan a valid credential QR code.')
        setLoading(false)
        return
      }

      // Verify with backend
      const response = await axios.post('/api/verifier/verify-qr', qrData)
      setResult(response.data)
      setQrInput('') // Clear input after successful verification
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else {
        setError('Verification failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setQrInput('')
    setResult(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ScanLine className="h-6 w-6 text-purple-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Verifier Portal</h1>
                <p className="text-xs text-gray-600">Scan and verify credentials</p>
              </div>
            </div>
            <Link to="/" className="text-sm text-gray-600 hover:text-gray-900">
              Back
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6 pb-20">
        <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
          {/* Scan Mode Toggle */}
          <div className="flex items-center justify-center space-x-4 pb-4 border-b">
            <button
              onClick={() => setScanMode('manual')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                scanMode === 'manual'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Manual Input
            </button>
            <button
              onClick={() => setScanMode('camera')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                scanMode === 'camera'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Camera Scan
            </button>
          </div>

          {scanMode === 'manual' ? (
            <>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Verify Credential
                </h2>
                <p className="text-gray-600">
                  Paste the QR code data from the patient's device
                </p>
              </div>

              <form onSubmit={handleVerifyQR} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    QR Code Data
                  </label>
                  <textarea
                    value={qrInput}
                    onChange={(e) => setQrInput(e.target.value)}
                    required
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                    placeholder='Paste QR code data here (JSON format)...'
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Tip: Copy the QR data from patient's screen or use a QR scanner app
                  </p>
                </div>

                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={loading || !qrInput}
                    className="flex-1 px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <ScanLine className="h-5 w-5" />
                        <span>Verify Credential</span>
                      </>
                    )}
                  </button>
                  {(result || error) && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </form>
            </>
          ) : (
            <div className="text-center py-8">
              <ScanLine className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Camera Scanner
              </h3>
              <p className="text-gray-600 mb-4">
                Camera scanning requires HTTPS and camera permissions
              </p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-left">
                <p className="text-sm text-yellow-800 mb-2">
                  <strong>Note:</strong> For development, use the Manual Input mode.
                </p>
                <p className="text-sm text-yellow-800">
                  In production with HTTPS, you can integrate a QR scanner library like react-qr-scanner.
                </p>
              </div>
              <button
                onClick={() => setScanMode('manual')}
                className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Switch to Manual Input
              </button>
            </div>
          )}

          {/* Success Result */}
          {result && result.status === 'success' && (
            <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 animate-in">
              <div className="flex items-start space-x-3">
                <CheckCircle className="h-8 w-8 text-green-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-green-900 mb-3">
                    ✓ Credential Verified!
                  </h3>
                  <p className="text-sm font-medium text-green-800 mb-4">
                    {result.message}
                  </p>

                  <div className="bg-white rounded-lg p-4 space-y-3">
                    <div className="flex items-start space-x-2">
                      <FileText className="h-5 w-5 text-gray-600 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          Credential Information:
                        </p>
                        <div className="space-y-2">
                          {Object.entries(result.credential_data).map(([key, value]) => (
                            <div key={key} className="flex">
                              <span className="text-sm font-medium text-gray-600 min-w-[120px]">
                                {key.replace('_', ' ').charAt(0).toUpperCase() + key.replace('_', ' ').slice(1)}:
                              </span>
                              <span className="text-sm text-gray-900 font-semibold">{value}</span>
                            </div>
                          ))}
                          <div className="flex">
                            <span className="text-sm font-medium text-gray-600 min-w-[120px]">
                              Issued:
                            </span>
                            <span className="text-sm text-gray-900">
                              {new Date(result.issued_at).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex">
                            <span className="text-sm font-medium text-gray-600 min-w-[120px]">
                              Schema:
                            </span>
                            <span className="text-sm text-gray-900">
                              {result.schema === "VaccinationCredential" ? "Vaccination Credential" : "Blood Report"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex items-start space-x-2 text-green-700 bg-green-50 p-3 rounded">
                        <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                        <div className="text-xs">
                          <p className="font-semibold mb-1">Verification Checks Passed:</p>
                          <ul className="list-disc list-inside space-y-1">
                            <li>Issuer registered on blockchain</li>
                            <li>Cryptographic signature valid</li>
                            <li>Credential integrity confirmed</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Result */}
          {error && (
            <div className="bg-red-50 border-2 border-red-500 rounded-lg p-6">
              <div className="flex items-start space-x-3">
                <XCircle className="h-8 w-8 text-red-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-red-900 mb-2">
                    Verification Failed
                  </h3>
                  <p className="text-sm text-red-700 mb-4">{error}</p>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">
                      Possible reasons:
                    </p>
                    <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                      <li>Invalid or corrupted QR code</li>
                      <li>Credential not found in system</li>
                      <li>Issuer not registered on blockchain</li>
                      <li>Tampered or forged credential</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-purple-900 mb-2">
            How to Verify:
          </h3>
          <ol className="text-sm text-purple-800 space-y-1 list-decimal list-inside">
            <li>Ask the patient to generate a QR code on their device</li>
            <li>Copy the QR code data or scan it with a QR scanner app</li>
            <li>Paste the data in the input field above</li>
            <li>Click "Verify Credential" to check authenticity</li>
          </ol>
        </div>
      </main>
    </div>
  )
}

export default VerifierPortal
