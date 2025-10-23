'use client';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useUser } from '../../../utils/useUser';
import Header from '../../../components/Header';
import { toast } from 'sonner';

interface ServiceRequest {
  id: number;
  request_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  service_type: string;
  location: string;
  address: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
  // include assigned provider id from API for ownership checks and better UX
  assigned_provider_id?: number;
  estimated_cost?: number;
}

interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  activeRequests: number;
  completedRequests: number;
  monthlyEarnings: number;
}

export default function ProfessionalDashboard() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState('overview');
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalRequests: 0,
    pendingRequests: 0,
    activeRequests: 0,
    completedRequests: 0,
    monthlyEarnings: 0
  });
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  // shadcn-style animation state for request actions
  const [uiAction, setUiAction] = useState<{ type: 'accept' | 'reject' | 'start' | 'complete' | null; state: 'idle' | 'loading' | 'success' | 'error' }>({ type: null, state: 'idle' });

  useEffect(() => {
    if (user) {
      fetchServiceRequests();
      fetchDashboardStats();
    }
  }, [user]);

  const fetchServiceRequests = async () => {
    try {
      const response = await fetch(`/api/professional/requests?userId=${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        setServiceRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching service requests:', error);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch(`/api/professional/stats?userId=${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats || stats);
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (requestId: string, action: string, message?: string) => {
    // start loading animation
    setUiAction({ type: action as any, state: 'loading' });
    try {
      const response = await fetch(`/api/professional/requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action,
          message,
          professionalId: user?.id
        }),
      });

      if (response.ok) {
        await fetchServiceRequests();
        await fetchDashboardStats();
        // success animation then close
        setUiAction({ type: action as any, state: 'success' });
        // toast feedback via Sonner
        const titles: Record<string, string> = {
          accept: 'Request accepted',
          reject: 'Request declined',
          start: 'Work started',
          complete: 'Request completed'
        };
        const descriptions: Record<string, string> = {
          accept: 'This request is now assigned to you.',
          reject: 'The request was declined and remains unassigned.',
          start: 'You can track progress from the dashboard.',
          complete: 'Great job! Status updated for the customer.'
        };
        toast.success(titles[action], { description: descriptions[action] });
        setTimeout(() => {
          setShowRequestModal(false);
          setUiAction({ type: null, state: 'idle' });
        }, 700);
        return;
      }

      // handle error responses with clearer messaging
      let serverMessage = '';
      try {
        const errorJson = await response.json();
        serverMessage = errorJson?.error || '';
      } catch {
        // ignore json parse error
      }

      const status = response.status;
      if (status === 403) {
        toast.error('Not authorized', { description: serverMessage || 'You can only modify your own requests.' });
      } else if (status === 400) {
        toast.error('Invalid action', { description: serverMessage || 'Status transition is not allowed.' });
      } else if (status === 404) {
        toast.error('Request not found', { description: 'This request no longer exists.' });
      } else {
        toast.error('Action failed', { description: serverMessage || 'Please try again.' });
      }
      setUiAction({ type: action as any, state: 'error' });
    } catch (error) {
      console.error('Error updating request:', error);
      setUiAction({ type: action as any, state: 'error' });
      toast.error('Network error', { description: 'Could not update request.' });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'accepted':
        return 'bg-blue-100 text-blue-800';
      case 'in_progress':
        return 'bg-indigo-100 text-indigo-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMenuClick={() => {}} onCreatePost={() => {}} onRequestService={() => {}} rightActions={null} currentPincode="000000" onPincodeChange={() => {}} />

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <button
            onClick={() => {
            if (typeof window !== 'undefined' && window.history.length > 1) {
            navigate(-1);
            } else {
            navigate('/professional');
            }
            }}
            className="px-3 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
            Back
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Professional Dashboard</h1>
          </div>
          <div className="flex space-x-3">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">New Service</button>
            <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300">Settings</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'requests'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Service Requests
              </button>
              <button
                onClick={() => setActiveTab('calendar')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'calendar'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Calendar
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'analytics'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Analytics
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Recent Requests */}
              <div className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">Recent Service Requests</h3>
                </div>
                <div className="p-6">
                  {serviceRequests.length === 0 ? (
                    <div className="text-center py-8">
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900">No service requests</h3>
                      <p className="mt-1 text-sm text-gray-500">Get started by promoting your services to attract customers.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {serviceRequests.slice(0, 5).map((request) => (
                        <div key={request.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                             onClick={() => {
                               setSelectedRequest(request);
                               setShowRequestModal(true);
                             }}>
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3">
                                <h4 className="text-sm font-medium text-gray-900">{request.customer_name}</h4>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                                  {request.status}
                                </span>
                                <span className={`text-xs font-medium ${getPriorityColor(request.priority)}`}>
                                  {request.priority} priority
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{request.service_type} - {request.location}</p>
                              <p className="text-sm text-gray-500 mt-1">{request.description.substring(0, 100)}...</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-500">{new Date(request.created_at).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">All Service Requests</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {serviceRequests.map((request) => (
                      <tr key={request.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{request.customer_name}</div>
                            <div className="text-sm text-gray-500">{request.customer_phone}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{request.service_type}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{request.location}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-sm font-medium ${getPriorityColor(request.priority)}`}>
                            {request.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                            {request.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{new Date(request.created_at).toLocaleDateString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={() => {
                              setSelectedRequest(request);
                              setShowRequestModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Calendar View</h3>
              <div className="text-center py-8">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 01-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">Calendar Integration</h3>
                <p className="mt-1 text-sm text-gray-500">Calendar view will be implemented here to show scheduled appointments.</p>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Analytics Overview</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-md">
                  <h4 className="text-sm font-medium text-gray-900">Monthly Earnings (estimate)</h4>
                  <p className="mt-2 text-2xl font-bold text-gray-900">${stats.monthlyEarnings}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-md">
                  <h4 className="text-sm font-medium text-gray-900">Average Response Time</h4>
                  <p className="mt-2 text-2xl font-bold text-gray-900">{Math.round(stats.monthlyEarnings / 10)} mins</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Request Modal */}
        {showRequestModal && selectedRequest && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
              </div>

              <div className="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all sm:max-w-2xl sm:w-full">
                <div className="p-6">
                  {uiAction.state !== 'idle' && (
                    <div className="mb-3">
                      {uiAction.state === 'loading' && (
                        <div className="text-center text-gray-600">Processing your action...</div>
                      )}
                      {uiAction.state === 'success' && (
                        <div className="text-center text-green-600 font-medium">Action completed successfully.</div>
                      )}
                      {uiAction.state === 'error' && (
                        <div className="text-center text-red-600 font-medium">Something went wrong. Please try again.</div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Service Request Details</h3>
                    <button onClick={() => setShowRequestModal(false)} className="text-gray-400 hover:text-gray-600">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Customer Name</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedRequest.customer_name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Phone</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedRequest.customer_phone}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Service Type</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedRequest.service_type}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Priority</label>
                        <p className="mt-1 text-sm text-gray-900 capitalize">{selectedRequest.priority}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Location</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedRequest.location}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Address</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedRequest.address}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Amount</label>
                        <p className="mt-1 text-sm text-gray-900">{selectedRequest.estimated_cost != null ? `$${selectedRequest.estimated_cost}` : 'Not specified'}</p>
                      </div>
                      <div></div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Description</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedRequest.description}</p>
                    </div>
                  </div>

                  <div className="mt-6 flex space-x-3">
                    {selectedRequest.status === 'pending' && (
                      <div className="flex space-x-3">
                        <button
                          onClick={() => handleRequestAction(selectedRequest.request_id, 'accept')}
                          disabled={uiAction.state === 'loading'}
                          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {uiAction.state === 'loading' && uiAction.type === 'accept' ? 'Accepting...' : 'Accept Request'}
                        </button>
                        <button
                          onClick={() => handleRequestAction(selectedRequest.request_id, 'reject')}
                          disabled={uiAction.state === 'loading'}
                          className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {uiAction.state === 'loading' && uiAction.type === 'reject' ? 'Declining...' : 'Decline Request'}
                        </button>
                      </div>
                    )}

                    {selectedRequest.status === 'accepted' && (
                      <button
                        onClick={() => handleRequestAction(selectedRequest.request_id, 'start')}
                        disabled={uiAction.state === 'loading'}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {uiAction.state === 'loading' && uiAction.type === 'start' ? 'Starting...' : 'Start Work'}
                      </button>
                    )}

                    {selectedRequest.status === 'in_progress' && (
                      <button
                        onClick={() => handleRequestAction(selectedRequest.request_id, 'complete')}
                        disabled={uiAction.state === 'loading'}
                        className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {uiAction.state === 'loading' && uiAction.type === 'complete' ? 'Completing...' : 'Mark Complete'}
                      </button>
                    )}

                    <button
                      onClick={() => setShowRequestModal(false)}
                      disabled={uiAction.state === 'loading'}
                      className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}