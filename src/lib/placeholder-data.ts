import { Target, CheckCircle, AlertTriangle, GanttChart, type LucideIcon } from 'lucide-react';

export interface Kpi {
  title: string;
  value: string;
  icon: LucideIcon;
  trend: {
    direction: 'up' | 'down' | 'stable';
    label: string;
  };
}

export const kpiData: Kpi[] = [
  {
    title: 'FPY (First Pass Yield)',
    value: '98.5%',
    icon: Target,
    trend: { direction: 'up', label: '+1.2% from last month' },
  },
  {
    title: 'Process Capability (Cpk)',
    value: '1.42',
    icon: CheckCircle,
    trend: { direction: 'up', label: '+0.05 from last quarter' },
  },
  {
    title: 'Open NC Reports',
    value: '3',
    icon: AlertTriangle,
    trend: { direction: 'down', label: '-2 from last week' },
  },
  {
    title: 'Certifications In Progress',
    value: '5',
    icon: GanttChart,
    trend: { direction: 'stable', label: 'On track' },
  },
];

export const yieldTrend = [
  { month: 'January', yield: 95.2 },
  { month: 'February', yield: 96.1 },
  { month: 'March', yield: 96.5 },
  { month: 'April', yield: 97.3 },
  { month: 'May', yield: 97.9 },
  { month: 'June', yield: 98.5 },
];

export const ppmTrend = [
  { month: 'January', ppm: 120 },
  { month: 'February', ppm: 110 },
  { month: 'March', ppm: 95 },
  { month: 'April', ppm: 75 },
  { month: 'May', ppm: 60 },
  { month: 'June', ppm: 45 },
];

export const recentIssues = [
  { id: 'NC-2024-031', product: 'Model Z-99', severity: 'High', status: 'Analysis', openedDate: '2024-07-20' },
  { id: 'NC-2024-030', product: 'Model X-45', severity: 'Medium', status: 'Solution Implemented', openedDate: '2024-07-18' },
  { id: 'NC-2024-029', product: 'Component A-1', severity: 'Critical', status: 'Containment', openedDate: '2024-07-21' },
  { id: 'NC-2024-028', product: 'Model Z-99', severity: 'Low', status: 'Closed', openedDate: '2024-07-15' },
];

export const documents = [
  { id: 'DOC001', name: 'TS-16949 Quality Manual', type: 'Manual', version: 'v3.2', status: 'Active', lastModified: '2024-06-15' },
  { id: 'DOC002', name: 'Control Plan - Model X-45', type: 'Control Plan', version: 'v1.5', status: 'Active', lastModified: '2024-07-01' },
  { id: 'DOC003', name: 'FMEA - Model Z-99', type: 'FMEA', version: 'v2.0', status: 'Active', lastModified: '2024-05-30' },
  { id: 'DOC004', name: 'ISO 9001:2015 Certificate', type: 'Certificate', version: 'N/A', status: 'Active', lastModified: '2023-09-01' },
  { id: 'DOC005', name: 'Work Instruction - Soldering', type: 'WI', version: 'v1.0', status: 'Archived', lastModified: '2022-01-20' },
];

export const solutions = [
  { id: 'SOL001', title: 'Component Misalignment on PCB Assembly', product: 'Model X-45', severity: 'High', status: 'Closed', description: 'Recurring issue of component C23 being misaligned after reflow soldering process.', rootCause: 'Incorrect solder paste stencil aperture design causing uneven paste deposition.', correctiveAction: 'Redesigned stencil with modified aperture dimensions. Implemented 100% 3D SPI post-printing.', lessonsLearned: 'Stencil design must be reviewed by process engineering for all new NPI projects.' },
  { id: 'SOL002', title: 'Cosmetic Defects on Housing Unit', product: 'Model Z-99', severity: 'Medium', status: 'Closed', description: 'Scratches and flow marks observed on the plastic housing after injection molding.', rootCause: 'Inadequate mold temperature and insufficient cooling time.', correctiveAction: 'Increased mold temperature by 10°C and extended cooling cycle by 3 seconds. Added operator visual inspection guide.', lessonsLearned: 'Molding parameters need to be validated with a larger sample size during process setup.' },
  { id: 'SOL003', title: 'Intermittent Power Failure', product: 'Power-Unit-A', severity: 'Critical', status: 'Analysis', description: 'Units failing during final functional test, losing power intermittently.', rootCause: 'TBD', correctiveAction: 'TBD', lessonsLearned: 'TBD' },
];

export const users = [
  { id: 1, name: 'Mingchang Peng', email: 'm.peng@qflow.dev', role: 'Admin', status: 'Active', avatar: 'https://placehold.co/100x100.png' },
  { id: 2, name: 'Jane Doe', email: 'j.doe@qflow.dev', role: 'Team Member', status: 'Active', avatar: 'https://placehold.co/100x100.png' },
  { id: 3, name: 'John Smith', email: 'j.smith@qflow.dev', role: 'Team Member', status: 'Active', avatar: 'https://placehold.co/100x100.png' },
  { id: 4, name: 'Emily White', email: 'e.white@qflow.dev', role: 'Read-only', status: 'Inactive', avatar: 'https://placehold.co/100x100.png' },
];

export const notifications = [
    { id: 1, title: 'Issue NC-2024-029 Assigned', description: 'You have been assigned to investigate a critical issue.', read: false },
    { id: 2, title: 'Document Expiring Soon', description: 'ISO 9001:2015 Certificate will expire in 30 days.', read: false },
    { id: 3, title: 'Report Ready for Review', description: 'Monthly Quality Report is now available.', read: true },
    { id: 4, title: 'New Solution Added', description: 'A new solution for "Cosmetic Defects" has been closed and added to the library.', read: true },
];
