export interface Complaint {
  id: string;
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
  lastModifiedBy: string;
  lastModifiedAt: string;
}