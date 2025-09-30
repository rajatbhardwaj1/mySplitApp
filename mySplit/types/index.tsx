// frontend/types.ts

// User types
export interface User {
  _id: string;
  name: string;
  // Add other fields like email, phone when implemented
}

// Group types
export interface Group {
  _id: string;
  title: string;
  participants: User[]; // Participants are User objects
  expenses?: Expense[]; // Optional: references to expenses
}

// AuthContext types
export interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (userData: User, userToken: string) => Promise<void>;
  logout: () => Promise<void>;
}

// API Response types (e.g., for sign-in)
export interface SignInResponse {
  _id: string;
  name: string;
  token: string;
}

// API Error type
export interface ApiError {
  message: string;
}

// Expense related types
export interface InvolvedUser {
  userId: string | User; // Can be just ID or populated User object
  share: number;
}

export type ExpenseType = 'expense' | 'income' | 'transfer';
export type SplitMethod = 'equal' | 'parts' | 'amounts';

export interface Expense {
  _id: string;
  groupId: string;
  title: string;
  description?: string;
  amount: number;
  paidBy: string | User; // Can be just ID or populated User object
  date: string; // Stored as ISO string
  type: ExpenseType;
  splitMethod?: SplitMethod; // Optional for income/transfer
  involvedUsers?: InvolvedUser[]; // Optional for income/transfer
  transferredTo?: string | User; // Optional, only for type 'transfer'
  createdAt?: string;
  updatedAt?: string;
}

// Balance related types
export interface Balance {
  userId: string;
  name: string;
  amount: number; // Net balance (positive if owed, negative if owes)
}

export interface Settlement {
  owesUserId: string;
  owesUserName: string;
  isOwedUserId: string;
  isOwedUserName: string;
  amount: number;
}