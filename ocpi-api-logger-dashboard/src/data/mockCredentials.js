// Mock OCPI credentials. In production this shape mirrors what
// GET /credentials would return from the real backend.
export const mockCredentials = [
  {
    id: '633c3845861469a0a9c54b8e',
    partyId: 'TCZ',
    countryCode: 'IN',
    role: 'CPO',
    name: 'TCZ Charging Pvt Ltd',
    status: 'active',
  },
  {
    id: '64a1f2b3c4d5e6f7a8b9c0d1',
    partyId: 'VLT',
    countryCode: 'IN',
    role: 'CPO',
    name: 'VoltEdge Infra Pvt Ltd',
    status: 'active',
  },
  {
    id: '651e0a2f9c3d4b5a6e7f8091',
    partyId: 'EMP',
    countryCode: 'IN',
    role: 'eMSP',
    name: 'EVMove Mobility Pvt Ltd',
    status: 'active',
  },
  {
    id: '6598a1c2d3e4f5061728394a',
    partyId: 'GRD',
    countryCode: 'IN',
    role: 'CPO',
    name: 'GridSpark Networks',
    status: 'inactive',
  },
];

export function getCredentialLabel(credential) {
  if (!credential) return '';
  const parts = [];
  if (credential.partyId && credential.partyId !== 'N/A') {
    parts.push(credential.partyId);
  }
  const name = credential.partnerName || credential.name || 'Partner';
  parts.push(name);
  if (credential.role) {
    parts.push(credential.role);
  }
  const company = credential.companyName || credential.company?.name;
  if (company) {
    parts.push(company);
  }
  return parts.join(' · ');
}
