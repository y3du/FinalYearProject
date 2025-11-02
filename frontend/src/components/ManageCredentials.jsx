import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Loader2, CheckCircle, AlertCircle, XCircle, FileText } from 'lucide-react';

const API_URL = 'http://127.0.0.1:5001';

function ManageCredentials({ issuerAddress }) {
  console.log("ManageCredentials rendering, issuerAddress:", issuerAddress); // Added for debug
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const fetchIssuedCredentials = useCallback(async () => {
    console.log("fetchIssuedCredentials called, issuerAddress:", issuerAddress); // Added for debug
    if (!issuerAddress) {
      console.log("No issuerAddress, returning."); // Added for debug
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const response = await axios.get(`${API_URL}/issuer/credentials/${issuerAddress}`);
      setCredentials(response.data.credentials);
    } catch (err) {
      console.error("Error fetching credentials:", err); // Added for debug
      setError(err.response?.data?.message || 'Failed to fetch issued credentials');
    } finally {
      setLoading(false);
    }
  }, [issuerAddress]);

  useEffect(() => {
    console.log("useEffect in ManageCredentials, issuerAddress:", issuerAddress); // Added for debug
    fetchIssuedCredentials();
  }, [fetchIssuedCredentials]);

  const handleRevokeCredential = async (credentialId) => {
    if (!window.confirm(`Are you sure you want to revoke credential ${credentialId}?`)) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await axios.post(`${API_URL}/revoke-credential`, {
        issuer_address: issuerAddress,
        credential_id: credentialId,
      });
      setSuccessMessage(response.data.message);
      // Refresh credentials after revocation
      fetchIssuedCredentials();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to revoke credential');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Manage Issued Credentials</h2>
        <p className="text-gray-600">
          View and revoke credentials issued by your hospital.
        </p>
      </div>

      {!issuerAddress && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            ⚠️ Please setup an issuer first to manage credentials.
          </p>
        </div>
      )}

      {loading && (
        <div className="flex items-center space-x-2 text-indigo-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading credentials...</span>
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

      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <p className="text-sm text-green-700 font-medium">{successMessage}</p>
          </div>
        </div>
      )}

      {!loading && !error && issuerAddress && credentials.length === 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Credentials Issued Yet</h3>
          <p className="text-gray-600">Start by issuing new credentials from the "Issue Credential" tab.</p>
        </div>
      )}

      {!loading && !error && issuerAddress && credentials.length > 0 && (
        <div className="space-y-4">
          {credentials.map((cred) => (
            <div key={cred.credential_id} className="bg-white rounded-lg shadow-md p-4 flex items-start space-x-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">
                  {cred.schema === "VaccinationCredential" ? "Vaccination Credential" : "Blood Report"}
                </h3>
                <p className="text-sm text-gray-600">Patient: {cred.credential_subject.patient_name}</p>
                <p className="text-xs text-gray-500 mt-1">ID: {cred.credential_id}</p>
                <p className="text-xs text-gray-500">Issued: {new Date(cred.issued_at).toLocaleDateString()}</p>
                {cred.revoked && (
                  <span className="inline-flex items-center mt-2 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    <XCircle className="h-3 w-3 mr-1" /> Revoked
                  </span>
                )}
              </div>
              {!cred.revoked && (
                <button
                  onClick={() => handleRevokeCredential(cred.credential_id)}
                  className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  disabled={loading}
                >
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManageCredentials;
