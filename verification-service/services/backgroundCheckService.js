/**
 * Background Check Service
 * Integrates with third-party background check APIs
 * Supports: Checkr, Certn, GoodHire, Sterling
 */

const axios = require('axios');

class BackgroundCheckService {
    constructor() {
        // Checkr API (Most popular for gig economy)
        this.checkrApiKey = process.env.CHECKR_API_KEY;
        this.checkrApiUrl = 'https://api.checkr.com/v1';
        
        // Certn API (Canadian & US)
        this.certnApiKey = process.env.CERTN_API_KEY;
        this.certnApiUrl = 'https://api.certn.co/api/v1';
        
        // GoodHire API
        this.goodhireApiKey = process.env.GOODHIRE_API_KEY;
        this.goodhireApiUrl = 'https://api.goodhire.com/v1';
        
        // Sterling API
        this.sterlingApiKey = process.env.STERLING_API_KEY;
        this.sterlingApiUrl = 'https://api.sterlingcheck.com/v2';
        
        // Default provider
        this.defaultProvider = process.env.BACKGROUND_CHECK_PROVIDER || 'checkr';
    }

    /**
     * Create background check for driver
     */
    async createBackgroundCheck(driverData) {
        try {
            switch (this.defaultProvider) {
                case 'checkr':
                    return await this.createCheckrBackgroundCheck(driverData);
                case 'certn':
                    return await this.createCertnBackgroundCheck(driverData);
                case 'goodhire':
                    return await this.createGoodHireBackgroundCheck(driverData);
                case 'sterling':
                    return await this.createSterlingBackgroundCheck(driverData);
                default:
                    throw new Error('Invalid background check provider');
            }
        } catch (error) {
            console.error('Background check creation error:', error);
            throw new Error('Failed to create background check: ' + error.message);
        }
    }

    /**
     * Checkr Background Check
     * Most popular for rideshare/delivery companies
     */
    async createCheckrBackgroundCheck(driverData) {
        try {
            const response = await axios.post(
                `${this.checkrApiUrl}/candidates`,
                {
                    first_name: driverData.firstName,
                    middle_name: driverData.middleName || '',
                    last_name: driverData.lastName,
                    email: driverData.email,
                    phone: driverData.phone,
                    dob: driverData.dateOfBirth, // YYYY-MM-DD
                    ssn: driverData.ssn, // Last 4 digits or full
                    zipcode: driverData.zipcode,
                    driver_license_number: driverData.licenseNumber,
                    driver_license_state: driverData.licenseState,
                    copy_requested: true
                },
                {
                    auth: {
                        username: this.checkrApiKey,
                        password: ''
                    }
                }
            );

            const candidateId = response.data.id;

            // Create report (MVR + Criminal + SSN Trace)
            const reportResponse = await axios.post(
                `${this.checkrApiUrl}/reports`,
                {
                    candidate_id: candidateId,
                    package: 'driver_pro', // Includes MVR, Criminal, SSN Trace
                    // Additional screenings
                    screenings: [
                        'ssn_trace',
                        'sex_offender_search',
                        'global_watchlist_search',
                        'county_criminal_search',
                        'national_criminal_search',
                        'motor_vehicle_report'
                    ]
                },
                {
                    auth: {
                        username: this.checkrApiKey,
                        password: ''
                    }
                }
            );

            return {
                success: true,
                provider: 'checkr',
                candidateId: candidateId,
                reportId: reportResponse.data.id,
                status: reportResponse.data.status,
                estimatedCompletionTime: '1-3 business days',
                message: 'Background check initiated successfully'
            };
        } catch (error) {
            console.error('Checkr API error:', error.response?.data || error);
            throw error;
        }
    }

    /**
     * Certn Background Check
     * Good for Canadian and US drivers
     */
    async createCertnBackgroundCheck(driverData) {
        try {
            const response = await axios.post(
                `${this.certnApiUrl}/applications`,
                {
                    applicant: {
                        first_name: driverData.firstName,
                        last_name: driverData.lastName,
                        email: driverData.email,
                        phone: driverData.phone,
                        date_of_birth: driverData.dateOfBirth,
                        driver_license_number: driverData.licenseNumber,
                        driver_license_state: driverData.licenseState
                    },
                    request_enhanced_identity_verification: true,
                    request_criminal_record_check: true,
                    request_motor_vehicle_records: true,
                    request_international_criminal_record_check: false,
                    request_softcheck: true
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.certnApiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                success: true,
                provider: 'certn',
                applicationId: response.data.id,
                status: response.data.status,
                estimatedCompletionTime: '1-2 business days',
                message: 'Background check initiated successfully'
            };
        } catch (error) {
            console.error('Certn API error:', error.response?.data || error);
            throw error;
        }
    }

    /**
     * GoodHire Background Check
     */
    async createGoodHireBackgroundCheck(driverData) {
        try {
            const response = await axios.post(
                `${this.goodhireApiUrl}/candidates`,
                {
                    first_name: driverData.firstName,
                    last_name: driverData.lastName,
                    email: driverData.email,
                    phone: driverData.phone,
                    dob: driverData.dateOfBirth,
                    ssn: driverData.ssn,
                    address: {
                        street: driverData.address,
                        city: driverData.city,
                        state: driverData.state,
                        zip: driverData.zipcode
                    }
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.goodhireApiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const candidateId = response.data.id;

            // Order background check
            const orderResponse = await axios.post(
                `${this.goodhireApiUrl}/orders`,
                {
                    candidate_id: candidateId,
                    package: 'rideshare_driver',
                    screenings: [
                        'criminal_records',
                        'motor_vehicle_records',
                        'ssn_verification',
                        'sex_offender_registry'
                    ]
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.goodhireApiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                success: true,
                provider: 'goodhire',
                candidateId: candidateId,
                orderId: orderResponse.data.id,
                status: orderResponse.data.status,
                estimatedCompletionTime: '1-3 business days',
                message: 'Background check initiated successfully'
            };
        } catch (error) {
            console.error('GoodHire API error:', error.response?.data || error);
            throw error;
        }
    }

    /**
     * Sterling Background Check
     */
    async createSterlingBackgroundCheck(driverData) {
        try {
            const response = await axios.post(
                `${this.sterlingApiUrl}/candidates`,
                {
                    firstName: driverData.firstName,
                    lastName: driverData.lastName,
                    email: driverData.email,
                    phone: driverData.phone,
                    dateOfBirth: driverData.dateOfBirth,
                    ssn: driverData.ssn,
                    address: {
                        street: driverData.address,
                        city: driverData.city,
                        state: driverData.state,
                        postalCode: driverData.zipcode,
                        country: 'US'
                    }
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.sterlingApiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                success: true,
                provider: 'sterling',
                candidateId: response.data.id,
                status: response.data.status,
                estimatedCompletionTime: '2-5 business days',
                message: 'Background check initiated successfully'
            };
        } catch (error) {
            console.error('Sterling API error:', error.response?.data || error);
            throw error;
        }
    }

    /**
     * Get background check status
     */
    async getBackgroundCheckStatus(reportId, provider = this.defaultProvider) {
        try {
            switch (provider) {
                case 'checkr':
                    return await this.getCheckrStatus(reportId);
                case 'certn':
                    return await this.getCertnStatus(reportId);
                case 'goodhire':
                    return await this.getGoodHireStatus(reportId);
                case 'sterling':
                    return await this.getSterlingStatus(reportId);
                default:
                    throw new Error('Invalid provider');
            }
        } catch (error) {
            console.error('Status check error:', error);
            throw error;
        }
    }

    /**
     * Get Checkr report status
     */
    async getCheckrStatus(reportId) {
        try {
            const response = await axios.get(
                `${this.checkrApiUrl}/reports/${reportId}`,
                {
                    auth: {
                        username: this.checkrApiKey,
                        password: ''
                    }
                }
            );

            const report = response.data;

            return {
                provider: 'checkr',
                reportId: reportId,
                status: report.status, // pending, consider, clear, suspended
                result: report.result, // clear, consider
                completed: report.status === 'complete',
                completedAt: report.completed_at,
                turnaroundTime: report.turnaround_time,
                adjudication: report.adjudication,
                screenings: {
                    criminal: report.criminal_search,
                    mvr: report.motor_vehicle_report,
                    ssnTrace: report.ssn_trace,
                    sexOffender: report.sex_offender_search,
                    globalWatchlist: report.global_watchlist_search
                },
                records: report.records || [],
                estimatedCompletion: report.estimated_completion_time
            };
        } catch (error) {
            console.error('Checkr status error:', error);
            throw error;
        }
    }

    /**
     * Evaluate background check results
     */
    evaluateBackgroundCheck(statusData) {
        const evaluation = {
            approved: false,
            risk: 'unknown',
            issues: [],
            recommendations: []
        };

        // Check status
        if (statusData.status !== 'complete') {
            evaluation.risk = 'pending';
            evaluation.recommendations.push('Background check still in progress');
            return evaluation;
        }

        // Checkr evaluation
        if (statusData.provider === 'checkr') {
            if (statusData.result === 'clear') {
                evaluation.approved = true;
                evaluation.risk = 'low';
            } else if (statusData.result === 'consider') {
                evaluation.approved = false;
                evaluation.risk = 'high';
                evaluation.issues.push('Background check flagged for review');
            }

            // Check specific screenings
            if (statusData.screenings.criminal?.result === 'consider') {
                evaluation.issues.push('Criminal record found');
                evaluation.risk = 'high';
            }

            if (statusData.screenings.mvr?.result === 'consider') {
                evaluation.issues.push('Driving record issues found');
                evaluation.risk = 'medium';
            }

            if (statusData.screenings.sexOffender?.result === 'consider') {
                evaluation.issues.push('Sex offender registry match');
                evaluation.risk = 'critical';
                evaluation.approved = false;
            }

            // Check records
            if (statusData.records && statusData.records.length > 0) {
                statusData.records.forEach(record => {
                    if (record.severity === 'felony') {
                        evaluation.issues.push(`Felony: ${record.charge}`);
                        evaluation.risk = 'critical';
                        evaluation.approved = false;
                    } else if (record.severity === 'misdemeanor') {
                        evaluation.issues.push(`Misdemeanor: ${record.charge}`);
                        if (evaluation.risk === 'low') {
                            evaluation.risk = 'medium';
                        }
                    }
                });
            }
        }

        // Add recommendations
        if (evaluation.risk === 'critical') {
            evaluation.recommendations.push('REJECT - Critical issues found');
        } else if (evaluation.risk === 'high') {
            evaluation.recommendations.push('MANUAL REVIEW REQUIRED');
        } else if (evaluation.risk === 'medium') {
            evaluation.recommendations.push('Review with caution');
        } else if (evaluation.risk === 'low') {
            evaluation.recommendations.push('APPROVE - No issues found');
        }

        return evaluation;
    }

    /**
     * Get webhook for background check updates
     */
    setupWebhook(webhookUrl) {
        // Setup webhook for real-time updates
        // This would be configured in the provider's dashboard
        return {
            webhookUrl: webhookUrl,
            events: [
                'report.completed',
                'report.disputed',
                'report.upgraded'
            ]
        };
    }
}

module.exports = new BackgroundCheckService();
