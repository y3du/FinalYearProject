import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { QRCodeSVG } from 'qrcode.react'
import { Smartphone, ArrowLeft, Wallet, QrCode, Loader2, AlertCircle, CheckCircle, XCircle } from 'lucide-react'

function PatientPortal() {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [credentials, setCredentials] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedCredential, setSelectedCredential] = useState(null)
  const [qrData, setQrData] = useState(null)
  const [selectedAttributes, setSelectedAttributes] = useState({}); // Initialize as empty object

  // Login with phone number
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await axios.get(`/api/patient/credentials/${phoneNumber}`)
      setCredentials(response.data.credentials)
      setIsLoggedIn(true)
    } catch (err) {
      setError('Failed to fetch credentials')
    } finally {
      setLoading(false)
    }
  }

  // Generate QR Code
  const handleGenerateQR = async () => {
    if (!selectedCredential) return

    setLoading(true)
    setError(null)

    const attributesToShare = Object.keys(selectedAttributes).filter(
      key => selectedAttributes[key] && selectedCredential.credential_subject.hasOwnProperty(key)
    )

    try {
      const response = await axios.post('/api/patient/generate-qr', {
        credential_id: selectedCredential.credential_id,
        attributes_to_share: attributesToShare
      })
      setQrData(response.data.qr_data)
    } catch (err) {
      setError('Failed to generate QR code')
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

  // Effect to update selectedAttributes when selectedCredential changes
  useEffect(() => {
    if (selectedCredential) {
      const initialAttrs = {};
      for (const key in selectedCredential.credential_subject) {
        initialAttrs[key] = true; // All attributes selected by default
      }
      setSelectedAttributes(initialAttrs);
    } else {
      setSelectedAttributes({}); // Clear if no credential is selected
    }
  }, [selectedCredential]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <Link to="/" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6">
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Portals</span>
          </Link>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="flex items-center justify-center mb-6">
              <div className="p-4 bg-green-100 rounded-full">
                <Smartphone className="h-12 w-12 text-green-600" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">
              Patient Portal
            </h1>
            <p className="text-center text-gray-600 mb-8">
              Enter your phone number to access your credentials
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg"
                  placeholder="Enter your phone number"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Loading...</span>
                  </>
                ) : (
                  <span>Access My Credentials</span>
                )}
              </button>
            </form>

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 pb-20">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Smartphone className="h-6 w-6 text-green-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">My Credentials</h1>
                <p className="text-xs text-gray-600">{phoneNumber}</p>
              </div>
            </div>
            <button
              onClick={() => setIsLoggedIn(false)}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {credentials.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <Wallet className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No Credentials Yet</h2>
            <p className="text-gray-600">
              Your credentials will appear here once issued by a hospital
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Wallet className="h-5 w-5" />
              <span>Your Credentials ({credentials.length})</span>
            </h2>

            {credentials.map((cred) => (
              <div
                key={cred.credential_id}
                className={`bg-white rounded-lg shadow-md p-4 cursor-pointer transition-all ${
                  selectedCredential?.credential_id === cred.credential_id
                    ? 'ring-2 ring-green-500'
                    : ''
                }`}
                onClick={() => {
                  setSelectedCredential(cred)
                  setQrData(null)
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {cred.schema === "VaccinationCredential" ? "Vaccination Credential" : "Blood Report"}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      Patient: {cred.credential_subject.patient_name}
                    </p>
                    {Object.entries(cred.credential_subject).map(([key, value]) => (
                      key !== "patient_name" && (
                        <p key={key} className="text-sm text-gray-600">
                          {key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}: {value}
                        </p>
                      )
                    ))}
                    <p className="text-xs text-gray-500 mt-2">
                      Issued: {new Date(cred.issued_at).toLocaleDateString()}
                    </p>
                  </div>
                  {selectedCredential?.credential_id === cred.credential_id && (
                    <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                  )}
                  {cred.revoked && (
                    <span className="inline-flex items-center ml-auto px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <XCircle className="h-3 w-3 mr-1" /> Revoked
                    </span>
                  )}
                </div>
              </div>
            ))}

            {/* QR Generation Section */}
            {selectedCredential && (
              <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                  <QrCode className="h-5 w-5" />
                  <span>Generate QR Code</span>
                </h3>

                <div>
                  <p className="text-sm font-medium text-gray-700 mb-3">
                    Select information to share:
                  </p>
                  <div className="space-y-2">
                    {Object.keys(selectedCredential.credential_subject).map(attr => (
                      <label key={attr} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <input
                          type="checkbox"
                          checked={selectedAttributes[attr]}
                          onChange={() => toggleAttribute(attr)}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <span className="text-sm font-medium text-gray-700">
                          {attr.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleGenerateQR}
                  disabled={loading}
                  className="w-full px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <QrCode className="h-5 w-5" />
                      <span>Generate QR Code</span>
                    </>
                  )}
                </button>

                {qrData && (
                  <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
                    <p className="text-center text-sm font-medium text-green-900 mb-4">
                      Show this QR code to the verifier
                    </p>
                    <div className="flex justify-center bg-white p-4 rounded-lg">
                      <QRCodeSVG
                        value={JSON.stringify(qrData)}
                        size={256}
                        level="H"
                        includeMargin={true}
                      />
                    </div>
                    <p className="text-center text-xs text-green-700 mt-4">
                      QR Code contains only the selected information
                    </p>
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default PatientPortal
