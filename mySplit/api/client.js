// frontend/api/client.js
// This file handles API requests for authentication and group/expense management.
// It is written in plain JavaScript.

import { Alert } from 'react-native';

// Base URL for your backend API.
// IMPORTANT: Replace 'http://192.168.29.218:3000' with your actual backend IP and port.
const API_BASE_URL = 'http://192.168.29.218:3000/api';

/**
 * Handles the API response, checking for success and parsing JSON.
 * Throws an error if the response is not OK.
 * @param {Response} res The fetch API Response object.
 * @returns {Promise<any>} A promise that resolves with the parsed JSON data.
 * @throws {Error} If the response status is not OK.
 */
const handleApiResponse = async (res) => {
  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || 'Something went wrong with the request.');
  }
  return res.json();
};

/**
 * API client for authentication-related endpoints.
 */
export const authApi = {
  signIn: async (name) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      return handleApiResponse(res);
    } catch (error) {
      console.error('Sign-in API error:', error);
      throw error;
    }
  },
};

/**
 * API client for group-related operations.
 */
export const groupApi = {
  createGroup: async (title, participantNames, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ title, participantNames }),
      });
      return handleApiResponse(res);
    } catch (error) {
      console.error('Create group API error:', error);
      throw error;
    }
  },
  getGroups: async (userId, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      return handleApiResponse(res);
    } catch (error) {
      console.error('Get groups API error:', error);
      throw error;
    }
  },
};

/**
 * API client for expense-related operations.
 */
export const expenseApi = {
  addExpense: async (groupId, expenseData, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(expenseData),
      });
      return handleApiResponse(res);
    } catch (error) {
      console.error('Add expense API error:', error);
      throw error;
    }
  },
  getExpensesByGroup: async (groupId, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/expenses`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      return handleApiResponse(res);
    } catch (error) {
      console.error('Get expenses by group API error:', error);
      throw error;
    }
  },
  getExpenseDetails: async (groupId, expenseId, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/expenses/${expenseId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      return handleApiResponse(res);
    } catch (error) {
      console.error('Get expense details API error:', error);
      throw error;
    }
  },
  getGroupBalances: async (groupId, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/balances`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      return handleApiResponse(res);
    } catch (error) {
      console.error('Get group balances API error:', error);
      throw error;
    }
  },
  getSettlementSuggestions: async (groupId, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/settlements`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      return handleApiResponse(res);
    } catch (error) {
      console.error('Get settlement suggestions API error:', error);
      throw error;
    }
  },
  // This function was misplaced, now correctly inside expenseApi object
  markSettlementPaid: async (groupId, settlementData, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/settlements/mark-paid`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(settlementData),
      });
      return handleApiResponse(res);
    } catch (error) {
      console.error('Mark settlement paid API error:', error);
      throw error;
    }
  },
};
