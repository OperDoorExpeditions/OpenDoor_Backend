import axios from 'axios';

const MESSAGE_CENTRAL_CONFIG = {
    baseURL: 'https://cpaas.messagecentral.com',
    customerId: 'C-F9545E8DCE3D4BA',
    authToken: 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJDLUY5NTQ1RThEQ0UzRDRCQSIsImlhdCI6MTc0NjYyMzYxMCwiZXhwIjoxOTA0MzAzNjEwfQ.D5lfm07pqIR0fOtCMhCJdSnaFNY1CCVOZfdKTaO7w9Vh9QgKmOHb5OM_QPlmMN1BYblyC53Hv-2VjX0ld_Ht1w',
    countryCode: '91'
};

export const sendOTP = async (phoneNumber) => {
    try {
        const response = await axios({
            method: 'POST',
            url: `${MESSAGE_CENTRAL_CONFIG.baseURL}/verification/v3/send`,
            params: {
                countryCode: MESSAGE_CENTRAL_CONFIG.countryCode,
                customerId: MESSAGE_CENTRAL_CONFIG.customerId,
                flowType: 'SMS',
                mobileNumber: phoneNumber
            },
            headers: {
                'authToken': MESSAGE_CENTRAL_CONFIG.authToken
            }
        });

        console.log('Message Central Response:', response.data);
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        console.error('Message Central Error:', error.response?.data || error.message);
        return {
            success: false,
            error: error.response?.data || error.message
        };
    }
}; 