const BASE_URL = 'https://www.geniushomehelp.com/api';
const LOCAL = 'https://bkh76w3v-7006.inc1.devtunnels.ms/api';

const API = {
     SEND_OTP: `${BASE_URL}/Auth/send-otp`,
     VERIFY_OTP: `${BASE_URL}/Auth/verify-otp`,
     REGISTER_CUSTOMER: `${BASE_URL}/Customer/register`,
     CUSTOMER_PROFILE: `${BASE_URL}/Customer/Profile`,
     CUSTOMER_ADDRESS: `${BASE_URL}/Customer/Address`,
     CUSTOMER_ADDRESSES: `${BASE_URL}/Customer/Addresses`,

         // Delete address
    CUSTOMER_DELETE_ADDRESS: `${BASE_URL}/Customer/Address`,
    CUSTOMER_SERVICES: `${BASE_URL}/Service/list-for-customer`,
    CUSTOMER_SERVICE_DETAILS: `${BASE_URL}/Service/get-for-customer`,

    CUSTOMER_BOOKING: `${BASE_URL}/Booking/v2`,
    CUSTOMER_MY_BOOKINGS: `${BASE_URL}/Booking/customer/my-bookings`,
    CUSTOMER_DASHBOARD: `${BASE_URL}/Customer/dashboard`,
};

// Add more endpoints here as needed


export default API;