// frontend/api/client.d.ts
// This file provides type declarations for the JavaScript module frontend/api/client.js.
// It allows TypeScript files (like signin.tsx) to correctly understand the types
// of data returned by the API functions defined in client.js.

import { SignInResponse, Group, Expense, Balance, Settlement } from '../types';

export declare const authApi: {
  signIn: (name: string) => Promise<SignInResponse>;
};

export declare const groupApi: {
  createGroup: (title: string, participantNames: string[], token: string) => Promise<Group>;
  getGroups: (userId: string, token: string) => Promise<Group[]>;
};

export declare const expenseApi: {
  addExpense: (groupId: string, expenseData: any, token: string) => Promise<Expense>; // `expenseData` type can be refined
  getExpensesByGroup: (groupId: string, token: string) => Promise<Expense[]>;
  getExpenseDetails: (groupId: string, expenseId: string, token: string) => Promise<Expense>;
  getGroupBalances: (groupId: string, token: string) => Promise<Balance[]>;
  getSettlementSuggestions: (groupId: string, token: string) => Promise<Settlement[]>;
  markSettlementPaid: (groupId: string, settlementData: { owesUserId: string; isOwedUserId: string; amount: number; }, token: string) => Promise<{ message: string; transfer: Expense }>;

};