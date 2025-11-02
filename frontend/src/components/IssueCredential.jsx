import { useState, useEffect } from 'react'
import axios from 'axios'
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react'

const API_URL = 'http://127.0.0.1:5001';

// Define the fields for each schema
// This is now dynamic and fetched from the backend
const initialBloodReportFields = [
  { name: 'wbc_count', label: 'WBC Count', value: '', placeholder: 'e.g., 4.5 x 10^9/L' },
  { name: 'rbc_count', label: 'RBC Count', value: '', placeholder: 'e.g., 5.0 x 10^12/L' },
  { name: 'hemoglobin', label: 'Hemoglobin', value: '', placeholder: 'e.g., 15 g/dL' },
];

function IssueCredential({ issuerAddress }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [schemas, setSchemas] = useState([]);
  const [selectedSchema, setSelectedSchema] = useState('');
  const [formData, setFormData] = useState({});
  const [bloodReportFields, setBloodReportFields] = useState(initialBloodReportFields);
  const [schemaDetails, setSchemaDetails] = useState({}); // To store schema attributes from backend

  useEffect(() => {
    const fetchSchemas = async () => {
      try {
        const response = await axios.get(`${API_URL}/schemas`);
        setSchemas(response.data.schemas);
        if (response.data.schemas.length > 0) {
          const firstSchemaName = response.data.schemas[0].schema_name;
          setSelectedSchema(firstSchemaName);
          setSchemaDetails(response.data.schemas.reduce((acc, schema) => {
            acc[schema.schema_name] = schema.attributes;
            return acc;
          }, {}));

          // Initialize formData based on the first schema's attributes
          if (response.data.schemas[0].attributes) {
            setFormData(
              response.data.schemas[0].attributes.reduce((acc, attr) => {
                acc[attr] = "";
                return acc;
              }, {})
            );
          }
        }
      } catch (error) {
        console.error("Failed to fetch schemas", error);
        setError("Failed to load credential types from the server.");
      }
    };
    fetchSchemas();
  }, []);

  useEffect(() => {
    if (selectedSchema && schemaDetails[selectedSchema]) {
      // Re-initialize formData when selectedSchema changes
      const currentSchemaAttributes = schemaDetails[selectedSchema];
      const newFormData = currentSchemaAttributes.reduce((acc, attr) => {
        acc[attr] = formData[attr] || ""; // Preserve existing values if they exist
        return acc;
      }, {});
      setFormData(newFormData);

      if (selectedSchema === "BloodReport") {
        setBloodReportFields(initialBloodReportFields);
      } else {
        setBloodReportFields([]);
      }
    }
  }, [selectedSchema, schemaDetails]);

  const handleSchemaChange = (e) => {
    const newSchema = e.target.value;
    setSelectedSchema(newSchema);
    // formData will be reset by the useEffect hook
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBloodReportFieldChange = (index, event) => {
    const { name, value } = event.target;
    const newFields = [...bloodReportFields];
    newFields[index][name] = value;
    setBloodReportFields(newFields);
  };

  const handleAddField = () => {
    setBloodReportFields([...bloodReportFields, { name: '', label: '', value: '', placeholder: '' }]);
  };

  const handleRemoveField = (index) => {
    const newFields = [...bloodReportFields];
    newFields.splice(index, 1);
    setBloodReportFields(newFields);
  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!issuerAddress) {
      setError('Please setup an issuer first')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    let credentialDataToSend = {};
    let patientPhone = formData.patient_phone; // Extract patient_phone
    
    if (selectedSchema === "BloodReport") {
      credentialDataToSend = {
        patient_name: formData.patient_name,
        report_details: bloodReportFields.reduce((acc, field) => {
          if (field.name && field.value) {
            acc[field.name] = field.value;
          }
          return acc;
        }, {})
      };
    } else {
      // For VaccinationCredential and other future schemas
      credentialDataToSend = { ...formData };
      delete credentialDataToSend.patient_phone; // Remove patient_phone from credential_data if not BloodReport
    }

    try {
      const response = await axios.post(`${API_URL}/issue-credential`, {
        issuer_address: issuerAddress,
        schema_name: selectedSchema,
        credential_data: credentialDataToSend,
        patient_phone: patientPhone // Include patient_phone at the top level
      })
      setResult(response.data)
      // Reset form
      setFormData({});
      setBloodReportFields(initialBloodReportFields);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to issue credential')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Issue Credential</h2>
        <p className="text-gray-600">
          Issue a verifiable vaccination credential signed by the registered issuer.
        </p>
      </div>

      {!issuerAddress && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            ⚠️ Please setup an issuer first before issuing credentials.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Credential Type
          </label>
          <select
            value={selectedSchema}
            onChange={handleSchemaChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="" disabled>Select a credential type</option>
            {schemas.map(schema => (
              <option key={schema.schema_name} value={schema.schema_name}>{schema.schema_name}</option>
            ))}
          </select>
        </div>

        {selectedSchema && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Patient Name
              </label>
              <input
                type="text"
                name="patient_name"
                value={formData.patient_name || ''}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter patient name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Patient Phone Number
              </label>
              <input
                type="text"
                name="patient_phone"
                value={formData.patient_phone || ''}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Enter patient phone number"
              />
            </div>

            {selectedSchema === "VaccinationCredential" && schemaDetails[selectedSchema] && (
              <>
                {schemaDetails[selectedSchema].filter(attr => attr !== 'patient_name' && attr !== 'patient_phone').map(attr => {
                  let inputType = "text";
                  let label = attr.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                  let placeholder = `Enter ${label.toLowerCase()}`;
                  let options = [];

                  if (attr === 'doses') {
                    inputType = "number";
                    placeholder = "e.g., 1 or 2";
                  } else if (attr === 'date_of_vaccination' || attr === 'next_dose_date') {
                    inputType = "date";
                    placeholder = "YYYY-MM-DD";
                  } else if (attr === 'manufacturer') {
                    inputType = "text"; // Can be a select if specific manufacturers are known
                    placeholder = "e.g., Pfizer, Moderna";
                  } else if (attr === 'vaccine_type') {
                    inputType = "select";
                    label = "Vaccine Type";
                    options = ['COVID-19 Pfizer', 'COVID-19 Moderna', 'COVID-19 J&J', 'COVID-19 AstraZeneca'];
                  }

                  return (
                    <div key={attr}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {label}
                      </label>
                      {inputType === 'select' ? (
                        <select
                          name={attr}
                          value={formData[attr] || ''}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                          <option value="">Select an option</option>
                          {options.map(option => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={inputType}
                          name={attr}
                          value={formData[attr] || ''}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder={placeholder}
                        />
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {selectedSchema === "BloodReport" && (
              <div className="space-y-4">
                {bloodReportFields.map((field, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      name="label"
                      value={field.label}
                      onChange={(e) => handleBloodReportFieldChange(index, e)}
                      placeholder="Field Label (e.g., WBC Count)"
                      className="w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                    <input
                      type="text"
                      name="value"
                      value={field.value}
                      onChange={(e) => handleBloodReportFieldChange(index, e)}
                      placeholder={field.placeholder || "Field Value"}
                      className="w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveField(index)}
                      className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddField}
                  className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
                >
                  Add New Field
                </button>
              </div>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !issuerAddress || !selectedSchema}
          className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Issuing Credential...</span>
            </>
          ) : (
            <span>Issue Credential</span>
          )}
        </button>
      </form>

      {/* Success Result */}
      {result && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-green-900 mb-2">
                Credential Issued Successfully!
              </h3>
              <div className="space-y-2 text-sm">
                <p className="text-green-700">{result.message}</p>
                <div className="bg-white p-3 rounded border border-green-200">
                  <p className="font-medium text-gray-700 mb-2">Credential Details:</p>
                  <pre className="text-xs overflow-x-auto">
                    {JSON.stringify(result.credential, null, 2)}
                  </pre>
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

export default IssueCredential
