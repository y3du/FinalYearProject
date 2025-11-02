import { useState } from 'react'
import { Shield, UserPlus, FileText, CheckCircle } from 'lucide-react'
import SetupIssuer from './components/SetupIssuer'
import IssueCredential from './components/IssueCredential'
import VerifyProof from './components/VerifyProof'

function App() {
  const [activeTab, setActiveTab] = useState('setup')
  const [issuerAddress, setIssuerAddress] = useState('')

  const tabs = [
    { id: 'setup', name: 'Setup Issuer', icon: UserPlus },
    { id: 'issue', name: 'Issue Credential', icon: FileText },
    { id: 'verify', name: 'Verify Proof', icon: CheckCircle },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-3">
            <Shield className="h-10 w-10 text-indigo-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Verifiable Credentials System
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Blockchain-powered credential issuance and verification
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                      ${activeTab === tab.id
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{tab.name}</span>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'setup' && (
              <SetupIssuer onIssuerCreated={setIssuerAddress} />
            )}
            {activeTab === 'issue' && (
              <IssueCredential issuerAddress={issuerAddress} />
            )}
            {activeTab === 'verify' && (
              <VerifyProof issuerAddress={issuerAddress} />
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

      {/* Footer */}
      <footer className="mt-12 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            Blockchain Verifiable Credentials System - Final Year Project
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
