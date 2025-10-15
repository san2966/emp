export interface User {
  id: string;
  username: string;
  password: string;
  role: 'director' | 'hr' | 'accounts' | 'employee' | 'admin' | 'ithead';
  profile: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    designation: string;
    profileImage?: string;
  };
}

export interface Employee {
  id: string;
  employeeName: string;
  username: string;
  password: string;
  designation: string;
  email: string;
  phone: string;
  address: string;
  aadhar: string;
  pan: string;
  bloodGroup: string;
  fatherName: string;
  fatherPhone: string;
  motherName: string;
  motherPhone: string;
  education: {
    highestEducation: string;
    degreeName: string;
    specialization: string;
    instituteName: string;
    boardUniversity: string;
    yearOfPassing: string;
    status: 'passed' | 'appearing';
    marks?: string;
    certifications: string;
  };
  experience: {
    type: 'fresher' | 'experienced';
    organizationName?: string;
    postHeld?: string;
    jobPeriodFrom?: string;
    jobPeriodTo?: string;
    reasonForLeaving?: string;
    previousCTC?: string;
    totalExperience?: string;
  };
  officeDetails: {
    dateOfJoining: string;
    additionalCharge: string;
    responsibilities: string;
  };
  photo?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  employeeId: string;
  subject: string;
  description: string;
  status: 'in-progress' | 'completed' | 'failed';
  assignedBy: string;
  assignedAt: string;
  completedAt?: string;
}

export interface Organization {
  id: string;
  name: string;
  type: string;
  ministry: string;
  status: {
    proposalSubmitted: boolean;
    presentationDone: boolean;
    followupDone: boolean;
    tenderMeeting: boolean;
    bidRaised: boolean;
    bidAwarded: boolean;
    workOrderReceived: boolean;
    deliveryInitiated: boolean;
    deliveryDone: boolean;
    paymentDone: boolean;
  };
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  model: string;
  description: string;
  image?: string;
  sales: ProductSale[];
  createdAt: string;
}

export interface ProductSale {
  id: string;
  quantity: number;
  date: string;
  createdAt: string;
}

export interface Notice {
  id: string;
  type: 'notice' | 'announcement';
  title: string;
  description: string;
  targetEmployees: string[];
  createdBy: string;
  createdAt: string;
}

export interface Requirement {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  employeeId: string;
  type: 'voucher' | 'travel';
  amount: number;
  date: string;
  receiptLink: string;
  description: string;
  from?: string;
  to?: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  designation?: string;
  department?: string;
  organization: string;
  email?: string;
  createdAt: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: 'paid' | 'medical' | 'exchange';
  date: string;
  reason: string;
  medicalCertificate?: string;
  workingDate?: string;
  reasonForWorking?: string;
  leaveDate?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Report {
  id: string;
  employeeId: string;
  date: string;
  office: string;
  task: string;
  status: 'completed' | 'pending';
  description: string;
  additionalInfo?: string;
  createdAt: string;
}