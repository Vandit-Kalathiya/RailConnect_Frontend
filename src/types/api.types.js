/**
 * RailConnect Data Contracts & Type Definitions (JSDoc)
 *
 * @typedef {Object} ApiResponse
 * @property {boolean} success - Whether the request was successful
 * @property {string|null} message - Server message
 * @property {any} data - Response payload
 * @property {ApiErrorDetail|null} error - Error object if success is false
 * @property {string} timestamp - Server ISO timestamp
 * @property {string} correlationId - Unique tracing UUID
 *
 * @typedef {Object} PageResponse
 * @property {Array<any>} content - Items for the current page
 * @property {number} page - Current page index (0-based)
 * @property {number} size - Number of items per page
 * @property {number} totalElements - Total number of elements across all pages
 * @property {number} totalPages - Total pages available
 * @property {boolean} first - Whether this is the first page
 * @property {boolean} last - Whether this is the last page
 *
 * @typedef {Object} ApiErrorDetail
 * @property {string} code - Standard error code
 * @property {string} message - Human-readable error description
 * @property {Array<string>} [details] - Detailed validation field errors
 * @property {string} timestamp - ISO timestamp of the error
 *
 * @typedef {Object} UserProfile
 * @property {string} id - Unique user ID (e.g. usr_99f2e32a)
 * @property {string} email - User email address
 * @property {string} fullName - Full name of the user
 * @property {string} [phoneNumber] - E.164 phone number
 * @property {string} [dateOfBirth] - YYYY-MM-DD
 * @property {'MALE'|'FEMALE'|'TRANSGENDER'} [gender] - Gender
 * @property {string} [profilePictureUrl] - URL to avatar image
 * @property {string[]} roles - Security roles (e.g. ['ROLE_USER'])
 * @property {'ACTIVE'|'SUSPENDED'|'PENDING_VERIFICATION'} status - User account status
 * @property {boolean} emailVerified - Email verification status
 * @property {boolean} [phoneVerified] - Phone verification status
 * @property {boolean} mfaEnabled - Multi-factor authentication flag
 * @property {string} [createdAt] - Account creation timestamp
 *
 * @typedef {Object} SavedPassenger
 * @property {string} [id] - Passenger ID
 * @property {string} fullName - Passenger full name
 * @property {number} age - Passenger age (1-120)
 * @property {'MALE'|'FEMALE'|'TRANSGENDER'} gender - Gender
 * @property {string} [berthPreference] - Berth preference
 * @property {string} [foodPreference] - Meal preference
 *
 * @typedef {Object} TrainClassAvailability
 * @property {string} travelClass - e.g. '3A', '2A', '1A'
 * @property {number} availableSeats - Number of available seats
 * @property {number} racSeats - RAC seats available
 * @property {number} waitlistCount - Current waitlist counter
 * @property {'AVAILABLE'|'RAC'|'WL'|'REGRET'} status - Availability status
 * @property {number} fare - Ticket fare in INR
 *
 * @typedef {Object} TrainSearchResult
 * @property {string} trainId - Unique train ID
 * @property {string} trainNumber - Train number (e.g. 12952)
 * @property {string} trainName - Name of the train
 * @property {string} trainType - Express/Rajdhani/Vande Bharat
 * @property {string} originStationCode - Origin station code
 * @property {string} originStationName - Origin station name
 * @property {string} destinationStationCode - Destination station code
 * @property {string} destinationStationName - Destination station name
 * @property {string} departureTime - HH:mm:ss
 * @property {string} arrivalTime - HH:mm:ss
 * @property {number} durationMinutes - Trip duration in minutes
 * @property {string[]} availableClasses - Available travel classes
 * @property {TrainClassAvailability[]} classAvailabilities - Live class seat counters
 *
 * @typedef {Object} BookingPassenger
 * @property {string} [id] - Passenger ID
 * @property {string} fullName - Full Name
 * @property {number} age - Age
 * @property {'MALE'|'FEMALE'|'TRANSGENDER'} gender - Gender
 * @property {string} [berthPreference] - Preferred berth
 * @property {string} [allocatedCoach] - Allocated coach (e.g. B3)
 * @property {string} [allocatedSeatNumber] - Allocated seat number
 * @property {string} [allocatedBerth] - Allocated berth
 * @property {string} [bookingStatus] - CNF / RAC / WL
 *
 * @typedef {Object} Booking
 * @property {string} id - Booking ID (e.g. bkg_0019fa8e)
 * @property {string} pnr - 10-digit PNR number
 * @property {string} userId - User ID
 * @property {string} trainNumber - Train number
 * @property {string} trainName - Train name
 * @property {string} originStationCode - Origin station
 * @property {string} destinationStationCode - Destination station
 * @property {string} travelDate - Date of journey (YYYY-MM-DD)
 * @property {string} travelClass - Travel class
 * @property {string} quota - Quota type
 * @property {number} totalFare - Total fare in INR
 * @property {string} status - Booking status
 * @property {BookingPassenger[]} passengers - Passenger list
 * @property {string} createdAt - Booking creation timestamp
 *
 * @typedef {Object} PaymentInitiationResult
 * @property {string} paymentId - Internal payment tracking ID
 * @property {string} gatewayOrderId - Gateway order ID (e.g. order_EK53Ju48x01)
 * @property {number} amount - Transaction amount
 * @property {string} currency - Currency (INR)
 * @property {'RAZORPAY'|'STRIPE'|'MOCK'} paymentGateway - Payment gateway
 * @property {string} gatewayKey - Public client gateway key
 *
 * @typedef {Object} NotificationItem
 * @property {string} id - Notification ID
 * @property {string} userId - Target user ID
 * @property {string} title - Notification title
 * @property {string} message - Notification text
 * @property {string} channel - Delivery channel
 * @property {'PENDING'|'DELIVERED'|'FAILED'} status - Delivery status
 * @property {boolean} read - Whether user has read this notification
 * @property {Object} [metadata] - Optional metadata (PNR, booking ID)
 * @property {string} createdAt - Timestamp
 */

export const TYPE_DEFINITIONS = {};
export default TYPE_DEFINITIONS;
