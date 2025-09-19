import React, { useState, useEffect } from "react";
import { Plus, Trash2, Calendar, AlertCircle, X } from "lucide-react";
import type { Complaint, AuthUser } from "../types/auth";

interface ClientDashboardProps {
  user: AuthUser;
}

export default function ClientDashboard({ user }: ClientDashboardProps) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(
    null
  );

  const [formData, setFormData] = useState({
    claimNumber: "",
    creationDate: new Date().toISOString().split("T")[0], // auto today
    articleNumber: "",
    articleDescription: "",
    deliveryNoteNumber: "",
    supplier: "",
    totalQuantity: "",
    defectiveQuantity: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    errorDescription: "",
    remarks: "",
    replacement: false,
    creditNote: false,
    repair: false,
    resend: false,
    errorPictures: [] as File[],
  });

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/complaints?role=client&userId=${user.id}`,
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
        }
      );
      const data = await response.json();
      if (data.success) setComplaints(data.data);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  };

  const uploadFiles = async (files: File[]) => {
    if (!files.length) return [];
    return files.map((file) => URL.createObjectURL(file));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormData({ ...formData, errorPictures: Array.from(e.target.files) });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const imageUrls = await uploadFiles(formData.errorPictures);

      const payload = {
        ...formData,
        client_id: user.id,
        created_at: new Date().toISOString(),
        errorPictures: imageUrls,
      };

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/complaints`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();
      if (data.success) {
        setComplaints([data.data, ...complaints]);
        setFormData({
          claimNumber: "",
          creationDate: new Date().toISOString().split("T")[0],
          articleNumber: "",
          articleDescription: "",
          deliveryNoteNumber: "",
          supplier: "",
          totalQuantity: "",
          defectiveQuantity: "",
          contactName: "",
          contactEmail: "",
          contactPhone: "",
          errorDescription: "",
          remarks: "",
          replacement: false,
          creditNote: false,
          repair: false,
          resend: false,
          errorPictures: [],
        });
        setShowForm(false);
      }
    } catch (error) {
      console.error("Error creating complaint:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (complaintId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette réclamation ?")) return;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/complaints/${complaintId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
        }
      );
      const data = await response.json();
      if (data.success)
        setComplaints(complaints.filter((c) => c.id !== complaintId));
    } catch (error) {
      console.error("Error deleting complaint:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "assigned":
        return "bg-blue-100 text-blue-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "En attente";
      case "assigned":
        return "Assignée";
      case "resolved":
        return "Résolue";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mes Réclamations</h2>
          <p className="text-gray-600">Gérez vos réclamations et suivez leur statut</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nouvelle Réclamation
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border p-6 space-y-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Réclamation Fournisseur</h3>

          {/* Claim number + date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label>N° Réclamation</label>
              <input
                type="text"
                name="claimNumber"
                value={formData.claimNumber}
                onChange={handleChange}
                required
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label>Date de création</label>
              <input
                type="text"
                name="creationDate"
                value={formData.creationDate}
                disabled
                className="w-full border rounded px-3 py-2 bg-gray-100"
              />
            </div>
          </div>

          {/* Article */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label>N° Article</label>
              <input
                type="text"
                name="articleNumber"
                value={formData.articleNumber}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label>Désignation Article</label>
              <input
                type="text"
                name="articleDescription"
                value={formData.articleDescription}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
              />
            </div>
          </div>

          {/* Livraison + Fournisseur */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label>N° Bon de livraison</label>
              <input
                type="text"
                name="deliveryNoteNumber"
                value={formData.deliveryNoteNumber}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label>Fournisseur</label>
              <input
                type="text"
                name="supplier"
                value={formData.supplier}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
              />
            </div>
          </div>

          {/* Quantités */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label>Quantité totale</label>
              <input
                type="number"
                name="totalQuantity"
                value={formData.totalQuantity}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <div>
              <label>Quantité défectueuse</label>
              <input
                type="number"
                name="defectiveQuantity"
                value={formData.defectiveQuantity}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
              />
            </div>
          </div>

          {/* Contact */}
          <div>
            <label>Contact</label>
            <input
              type="text"
              name="contactName"
              value={formData.contactName}
              onChange={handleChange}
              placeholder="Nom et prénom"
              className="w-full border rounded px-3 py-2 mb-2"
            />
            <input
              type="email"
              name="contactEmail"
              value={formData.contactEmail}
              onChange={handleChange}
              placeholder="Email"
              className="w-full border rounded px-3 py-2 mb-2"
            />
            <input
              type="text"
              name="contactPhone"
              value={formData.contactPhone}
              onChange={handleChange}
              placeholder="Téléphone"
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Erreur */}
          <div>
            <label>Description du défaut</label>
            <textarea
              name="errorDescription"
              value={formData.errorDescription}
              onChange={handleChange}
              rows={3}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Cases à cocher */}
          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center">
              <input type="checkbox" name="replacement" checked={formData.replacement} onChange={handleChange} className="mr-2" />
              Remplacement
            </label>
            <label className="flex items-center">
              <input type="checkbox" name="creditNote" checked={formData.creditNote} onChange={handleChange} className="mr-2" />
              Note de crédit
            </label>
            <label className="flex items-center">
              <input type="checkbox" name="repair" checked={formData.repair} onChange={handleChange} className="mr-2" />
              Réparation
            </label>
            <label className="flex items-center">
              <input type="checkbox" name="resend" checked={formData.resend} onChange={handleChange} className="mr-2" />
              Réexpédition
            </label>
          </div>

          {/* Remarques */}
          <div>
            <label>Remarques</label>
            <textarea
              name="remarks"
              value={formData.remarks}
              onChange={handleChange}
              rows={2}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* Images */}
          <div>
            <label>Images du défaut</label>
            <input type="file" multiple onChange={handleFileChange} />
          </div>

          <div className="flex space-x-3">
            <button type="submit" disabled={submitting} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50">
              {submitting ? "Envoi..." : "Soumettre"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition">
              Annuler
            </button>
          </div>
        </form>
      )}

      {/* Complaint List */}
      <div className="space-y-4">
        {complaints.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune réclamation</h3>
            <p className="text-gray-600">Vous n'avez pas encore soumis de réclamation.</p>
          </div>
        ) : (
          complaints.map((complaint) => (
            <div
              key={complaint.id}
              onClick={() => setSelectedComplaint(complaint)}
              className="bg-white rounded-lg shadow-sm border p-6 cursor-pointer hover:bg-gray-50"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {complaint.claimNumber || "Réclamation"}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        complaint.status
                      )}`}
                    >
                      {getStatusText(complaint.status)}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-3">{complaint.errorDescription}</p>
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="w-4 h-4 mr-1" />
                    {new Date(complaint.created_at).toLocaleDateString("fr-FR")}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(complaint.id);
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Supprimer la réclamation"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal details */}
      {selectedComplaint && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white w-full max-w-3xl rounded-lg shadow-lg p-6 relative">
            <button onClick={() => setSelectedComplaint(null)} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Réclamation N° {selectedComplaint.claimNumber}
            </h3>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <p><strong>Date:</strong> {new Date(selectedComplaint.created_at).toLocaleDateString("fr-FR")}</p>
              <p><strong>Article:</strong> {selectedComplaint.articleNumber} - {selectedComplaint.articleDescription}</p>
              <p><strong>Fournisseur:</strong> {selectedComplaint.supplier}</p>
              <p><strong>Quantité totale:</strong> {selectedComplaint.totalQuantity}</p>
              <p><strong>Quantité défectueuse:</strong> {selectedComplaint.defectiveQuantity}</p>
              <p><strong>Contact:</strong> {selectedComplaint.contactName} ({selectedComplaint.contactEmail})</p>
              <p><strong>Téléphone:</strong> {selectedComplaint.contactPhone}</p>
            </div>

            <div className="mt-4 space-y-2">
              <p><strong>Description du défaut:</strong> {selectedComplaint.errorDescription}</p>
              <p><strong>Remplacement:</strong> {selectedComplaint.replacement ? "Oui" : "Non"}</p>
              <p><strong>Note de crédit:</strong> {selectedComplaint.creditNote ? "Oui" : "Non"}</p>
              <p><strong>Réparation:</strong> {selectedComplaint.repair ? "Oui" : "Non"}</p>
              <p><strong>Réexpédition:</strong> {selectedComplaint.resend ? "Oui" : "Non"}</p>
              <p><strong>Remarques:</strong> {selectedComplaint.remarks}</p>
            </div>

            {selectedComplaint.errorPictures?.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-4">
                {selectedComplaint.errorPictures.map((pic, idx) => (
                  <img key={idx} src={pic} alt={`Erreur ${idx + 1}`} className="rounded border" />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
