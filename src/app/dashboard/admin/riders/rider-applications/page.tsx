
"use client";

import { useState } from "react";
import { FiSearch, FiX, FiUser, FiMapPin, FiCheckCircle, FiXCircle, FiAlertTriangle } from "react-icons/fi";
import { toast } from "react-hot-toast";
import {
  useGetAllApplicationsQuery,
  useApproveApplicationMutation,
  useRejectApplicationMutation,
} from "@/redux/api/riderApi";
import { useGetAllAreasQuery } from "@/redux/api/areaApi";
import ApplicationActionModal from "../components/ApplicationActionModal";

const RiderApplicationsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: "approve" | "reject" | null;
  }>({ isOpen: false, type: null });

  // Modals
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showAreasModal, setShowAreasModal] = useState(false);

  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [rejectReason, setRejectReason] = useState("");

  const {
    data: applicationsResponse,
    isLoading,
    refetch,
  } = useGetAllApplicationsQuery({
    searchTerm,
    status: statusFilter || undefined,
    page,
    limit: 10,
  });

  const { data: areasData } = useGetAllAreasQuery({});

  const [approveApplication, { isLoading: approving }] =
    useApproveApplicationMutation();
  const [rejectApplication, { isLoading: rejecting }] =
    useRejectApplicationMutation();

  const applications = (applicationsResponse as any)?.data?.data || [];
  const stats = (applicationsResponse as any)?.data?.stats || {};
  const areas = areasData?.data || [];

  // Open Modals
  const openAreasModal = (app: any) => {
    setSelectedApp(app);
    setShowAreasModal(true);
  };

  // action modal handler
  const handleAction = async (data: {
    assignedAreas?: string[];
    reason?: string;
  }) => {
    try {
      if (modalConfig.type === "approve") {
        await approveApplication({
          id: selectedApp._id,
          assignedAreas: data.assignedAreas,
        }).unwrap();
        toast.success("Rider Approved!");
      } else {
        await rejectApplication({
          id: selectedApp._id,
          reason: data.reason,
        }).unwrap();
        toast.success("Application Rejected!");
      }
      setModalConfig({ isOpen: false, type: null });
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Operation failed");
    }
  };

  // Handle Approve
  // Handle Approve - Updated (Area optional)
  const handleApprove = async () => {
    if (!selectedApp) return;

    try {
      // যদি কোনো এরিয়া সিলেক্ট না করা হয় তাহলে preferredAreas ব্যবহার করবে
      const finalAreas =
        selectedAreas.length > 0
          ? selectedAreas
          : selectedApp.preferredAreas?.map((a: any) => a._id) || [];

      await approveApplication({
        id: selectedApp._id,
        assignedAreas: finalAreas,
      }).unwrap();

      toast.success("✅ Rider Approved Successfully!");
      setShowApproveModal(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to approve application");
    }
  };
  // Handle Reject
  const handleReject = async () => {
    if (!rejectReason.trim()) {
      return toast.error("Please write a reason for rejection");
    }

    try {
      await rejectApplication({
        id: selectedApp._id,
        reason: rejectReason.trim(),
      }).unwrap();

      toast.success("❌ Application Rejected");
      setShowRejectModal(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to reject");
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-md border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Rider Applications
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Review and manage new rider requests
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total", value: stats.total || 0, color: "text-gray-800" },
          {
            label: "Pending",
            value: stats.pending || 0,
            color: "text-amber-600",
          },
          {
            label: "Approved",
            value: stats.approved || 0,
            color: "text-green-600",
          },
          {
            label: "Rejected",
            value: stats.rejected || 0,
            color: "text-red-600",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white p-5 rounded-md border border-gray-200 shadow-sm"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className={`text-3xl font-bold mt-1 ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-md border border-gray-200 shadow-sm">
        <div className="relative w-full md:w-96">
          <FiSearch
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search by name or phone..."
            className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-md outline-none focus:border-[color:var(--color-primary)] focus:bg-white transition-all text-sm"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2.5 border border-gray-200 rounded-md text-sm focus:border-[color:var(--color-primary)]"
          >
            <option value="">All Applications</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <button
            onClick={resetFilters}
            className="px-5 py-2.5 border border-gray-200 rounded-md hover:bg-gray-50"
          >
            Reset
          </button>
          <button
            onClick={() => refetch()}
            className="px-5 py-2.5 border border-gray-200 rounded-md hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-md border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                Applicant
              </th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                Vehicle
              </th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                Preferred Areas
              </th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td colSpan={6} className="px-6 py-8">
                    <div className="h-16 bg-gray-100 rounded w-full"></div>
                  </td>
                </tr>
              ))
            ) : applications.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  No applications found
                </td>
              </tr>
            ) : (
              applications.map((app: any) => (
                <tr key={app._id} className="hover:bg-gray-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <FiUser size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">
                          {app.fullName}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium">{app.phone}</p>
                    <p className="text-xs text-gray-500">{app.userID?.email}</p>
                  </td>
                  <td className="px-6 py-4 capitalize">{app.vehicleType?.replace("_", " ")}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => openAreasModal(app)}
                      className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                    >
                      <FiMapPin size={16} />
                      <span>{app.preferredAreas?.length || 0} Areas</span>
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize
                                            ${
                                              app.status === "approved"
                                                ? "bg-green-100 text-green-700"
                                                : app.status === "rejected"
                                                  ? "bg-red-100 text-red-700"
                                                  : "bg-amber-100 text-amber-700"
                                            }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {app.status === "pending" && (
                      <div className="flex gap-2 justify-end">
                        {/* Approve Button */}
                        <button
                          onClick={() => {
                            setSelectedApp(app);
                            setModalConfig({ isOpen: true, type: "approve" });
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow"
                        >
                          <FiCheckCircle size={16} />
                          Approve
                        </button>

                        {/* Reject Button */}
                        <button
                          onClick={() => {
                            setSelectedApp(app);
                            setModalConfig({ isOpen: true, type: "reject" });
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-sm rounded-lg font-medium transition-all duration-200"
                        >
                          <FiXCircle size={16} />
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {modalConfig.isOpen && (
          <ApplicationActionModal
            type={modalConfig.type}
            app={selectedApp}
            onClose={() => setModalConfig({ isOpen: false, type: null })}
            onConfirm={handleAction}
            isLoading={approving || rejecting}
          />
        )}
      </div>

      {/* Areas View Modal */}
      {showAreasModal && selectedApp && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-5 border-b flex justify-between items-center">
              <h2 className="font-bold text-lg">Preferred Areas</h2>
              <button
                onClick={() => setShowAreasModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX size={24} />
              </button>
            </div>
            <div className="p-5 max-h-96 overflow-y-auto space-y-3">
              {selectedApp.preferredAreas?.map((area: any) => (
                <div
                  key={area._id}
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl"
                >
                  <FiMapPin className="text-[color:var(--color-primary)]" size={20} />
                  <span className="font-medium text-gray-800">{area.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Approve Modal */}
      {showApproveModal && selectedApp && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-green-700">
                Approve Rider
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {selectedApp.fullName}
              </p>
            </div>

            <div className="p-6">
              <p className="font-medium mb-4 text-gray-700">
                Select Areas (Optional)
              </p>
              <p className="text-xs text-gray-500 mb-4">
                If no area selected, preferred areas will be used.
              </p>

              <div className="max-h-80 overflow-y-auto space-y-2 pr-2">
                {areas.map((area: any) => (
                  <label
                    key={area._id}
                    className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedAreas.includes(area._id)}
                      onChange={() => {
                        if (selectedAreas.includes(area._id)) {
                          setSelectedAreas(
                            selectedAreas.filter((id) => id !== area._id),
                          );
                        } else {
                          setSelectedAreas([...selectedAreas, area._id]);
                        }
                      }}
                      className="w-5 h-5 accent-[color:var(--color-primary)]"
                    />
                    <span>{area.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="p-4 border-t flex gap-3">
              <button
                onClick={() => setShowApproveModal(false)}
                className="flex-1 py-3.5 border border-gray-300 rounded-xl font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                disabled={approving}
                className="flex-1 py-3.5 bg-[color:var(--color-primary)] hover:bg-[color:var(--color-primary-dark)] text-white rounded-xl font-bold disabled:opacity-70"
              >
                {approving ? "Approving..." : "Approve Rider"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal - Improved Design */}
      {showRejectModal && selectedApp && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b flex items-center gap-3 text-red-600">
              <FiAlertTriangle size={24} />
              <h2 className="text-xl font-bold">Reject Application</h2>
            </div>

            <div className="p-6">
              <p className="mb-2 text-gray-700">
                Reason for rejecting <b>{selectedApp.fullName}</b>
              </p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Write detailed rejection reason here..."
                className="w-full h-36 p-4 border border-gray-300 rounded-xl focus:border-red-400 outline-none resize-y"
              />
            </div>

            <div className="p-4 border-t flex gap-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 py-3.5 border border-gray-300 rounded-xl font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={rejecting || !rejectReason.trim()}
                className="flex-1 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold disabled:opacity-70 transition-all"
              >
                {rejecting ? "Rejecting..." : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiderApplicationsPage;
