export interface Complaint {
  id: string;

  // Basic complaint info
  claimNumber: string;              // Reklamation Nr.
  creationDate: string;             // Datum der Erstellung (ISO date string)
  articleNumber: string;            // Artikelnummer
  articleDescription: string;       // Artikelbez.
  deliveryNoteNumber: string;       // Lieferschein Nr.
  supplier: string;                 // Lieferant

  // Quantities
  totalQuantity: number;            // Anzahl Teile
  defectiveQuantity: number;        // Anzahl Fehler

  // Contact info
  contactPerson: string;            // Ansprechpartner
  contactName: string;              // Name
  contactEmail: string;             // Email
  contactPhone: string;             // Phone number

  // Error & resolution
  errorDescription: string;         // Fehlerbeschreibung
  requestAction: string;            // Wir bitten um
  statementResponse: string;        // Statement / Response
  reportDeadline: '3D' | '5D' | '8D'; // 3D in 24h / 5D in 7 days / 8D in 4 weeks
  replacement: boolean;             // Replacement requested
  creditNote: boolean;              // Credit note requested

  // Additional info
  remarks: string;                  // Bemerkungen
  errorPictures: string[];          // URLs of uploaded error images

  // Old fields kept for compatibility
  title: string;
  description: string;
  clientId: string;
  supplierId: string | null;
  status: 'new' | 'assigned' | 'in_progress' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface Report8D {
  id: string;
  complaintId: string;

  d1_team: string[];
  d2_problem: string;
  d3_containment: string;
  d4_rootCause: string;
  d5_corrective: string;
  d6_implementation: string;
  d7_prevention: string;
  d8_validation: string;

  status: 'draft' | 'in_review' | 'approved';

  // Traceability
  lastModifiedBy: string;  // Admin name or ID
  lastModifiedAt: string;  // ISO timestamp
}
