/**
 * 2. User Profile & Saved Entity Management Service (/api/v1/users)
 */

import { apiClient, executeRequest } from '../http/apiClient.js';
import { API_ENDPOINTS } from '../../config/api.endpoints.js';
import { mockFallback } from '../http/mockFallback.js';

export const userService = {
  /**
   * 2.1 Get User Profile by ID
   * @param {string} userId
   */
  async getProfile(userId = 'me') {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.USERS.PROFILE(userId)),
      () => mockFallback.getProfile()
    );
  },

  /**
   * 2.2 Update User Profile
   * @param {string} userId
   * @param {{ fullName?: string, phoneNumber?: string, dateOfBirth?: string, gender?: string }} updates
   */
  async updateProfile(userId = 'me', updates) {
    return executeRequest(
      () => apiClient.put(API_ENDPOINTS.USERS.PROFILE(userId), updates),
      () => mockFallback.updateProfile(updates)
    );
  },

  /**
   * 2.3 Update Profile Picture URL
   * @param {string} userId
   * @param {string} profilePictureUrl
   */
  async updateProfilePicture(userId = 'me', profilePictureUrl) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.USERS.PROFILE_PICTURE(userId), { profilePictureUrl }),
      () => mockFallback.updateProfile({ profilePictureUrl })
    );
  },

  // --- 2.4 Saved Passengers Management ---

  /**
   * List all saved passengers
   * @param {string} userId
   */
  async getSavedPassengers(userId = 'me') {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.USERS.PASSENGERS(userId)),
      () => mockFallback.getPassengers()
    );
  },

  /**
   * Add new saved passenger
   * @param {string} userId
   * @param {{ fullName: string, age: number, gender: string, berthPreference?: string, foodPreference?: string }} passenger
   */
  async addSavedPassenger(userId = 'me', passenger) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.USERS.PASSENGERS(userId), passenger),
      () => mockFallback.addPassenger(passenger)
    );
  },

  /**
   * Get single saved passenger
   * @param {string} userId
   * @param {string} passengerId
   */
  async getSavedPassengerById(userId = 'me', passengerId) {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.USERS.PASSENGER_BY_ID(userId, passengerId)),
      () => mockFallback.getPassengers().then((list) => list.find((p) => p.id === passengerId))
    );
  },

  /**
   * Update saved passenger
   * @param {string} userId
   * @param {string} passengerId
   * @param {Object} updates
   */
  async updateSavedPassenger(userId = 'me', passengerId, updates) {
    return executeRequest(
      () => apiClient.put(API_ENDPOINTS.USERS.PASSENGER_BY_ID(userId, passengerId), updates),
      () => mockFallback.addPassenger({ ...updates, id: passengerId })
    );
  },

  /**
   * Remove saved passenger
   * @param {string} userId
   * @param {string} passengerId
   */
  async deleteSavedPassenger(userId = 'me', passengerId) {
    return executeRequest(
      () => apiClient.delete(API_ENDPOINTS.USERS.PASSENGER_BY_ID(userId, passengerId)),
      () => mockFallback.deletePassenger(passengerId)
    );
  },

  // --- 2.5 Saved Addresses Management ---

  /**
   * List all saved addresses
   * @param {string} userId
   */
  async getSavedAddresses(userId = 'me') {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.USERS.ADDRESSES(userId)),
      () => mockFallback.getAddresses()
    );
  },

  /**
   * Add new address
   * @param {string} userId
   * @param {Object} address
   */
  async addSavedAddress(userId = 'me', address) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.USERS.ADDRESSES(userId), address),
      () => mockFallback.addAddress(address)
    );
  },

  /**
   * Update address
   * @param {string} userId
   * @param {string} addressId
   * @param {Object} address
   */
  async updateSavedAddress(userId = 'me', addressId, address) {
    return executeRequest(
      () => apiClient.put(API_ENDPOINTS.USERS.ADDRESS_BY_ID(userId, addressId), address),
      () => mockFallback.addAddress({ ...address, id: addressId })
    );
  },

  /**
   * Remove address
   * @param {string} userId
   * @param {string} addressId
   */
  async deleteSavedAddress(userId = 'me', addressId) {
    return executeRequest(
      () => apiClient.delete(API_ENDPOINTS.USERS.ADDRESS_BY_ID(userId, addressId)),
      () => mockFallback.deleteAddress(addressId)
    );
  },

  // --- 2.6 Emergency Contacts Management ---

  /**
   * List emergency contacts
   * @param {string} userId
   */
  async getEmergencyContacts(userId = 'me') {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.USERS.EMERGENCY_CONTACTS(userId)),
      () => mockFallback.getEmergencyContacts()
    );
  },

  /**
   * Add emergency contact
   * @param {string} userId
   * @param {{ name: string, relationship: string, phoneNumber: string, email?: string }} contact
   */
  async addEmergencyContact(userId = 'me', contact) {
    return executeRequest(
      () => apiClient.post(API_ENDPOINTS.USERS.EMERGENCY_CONTACTS(userId), contact),
      () => mockFallback.addEmergencyContact(contact)
    );
  },

  /**
   * Remove emergency contact
   * @param {string} userId
   * @param {string} contactId
   */
  async deleteEmergencyContact(userId = 'me', contactId) {
    return executeRequest(
      () => apiClient.delete(API_ENDPOINTS.USERS.EMERGENCY_CONTACT_BY_ID(userId, contactId)),
      () => mockFallback.deleteEmergencyContact(contactId)
    );
  },

  // --- 2.7 Preferences Management ---

  /**
   * Get travel & notification preferences
   * @param {string} userId
   */
  async getPreferences(userId = 'me') {
    return executeRequest(
      () => apiClient.get(API_ENDPOINTS.USERS.PREFERENCES(userId)),
      () => mockFallback.getPreferences()
    );
  },

  /**
   * Update preferences
   * @param {string} userId
   * @param {Object} preferences
   */
  async updatePreferences(userId = 'me', preferences) {
    return executeRequest(
      () => apiClient.put(API_ENDPOINTS.USERS.PREFERENCES(userId), preferences),
      () => mockFallback.updatePreferences(preferences)
    );
  }
};

export default userService;
