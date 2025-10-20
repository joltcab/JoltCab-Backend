const https = require('https');

const getCountryFromIP = (ip) => {
    return new Promise((resolve, reject) => {
        if (!ip || ip === '::1' || ip === '127.0.0.1' || ip.startsWith('::ffff:127.')) {
            return resolve({ country_code: 'US', country_name: 'United States' });
        }

        const cleanIP = ip.replace('::ffff:', '');
        
        const options = {
            hostname: 'ipapi.co',
            path: `/${cleanIP}/json/`,
            method: 'GET',
            timeout: 3000,
            headers: {
                'User-Agent': 'JoltCab/1.0'
            }
        };

        const req = https.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    if (res.statusCode === 200) {
                        const geoData = JSON.parse(data);
                        resolve({
                            country_code: geoData.country_code || null,
                            country_name: geoData.country_name || null,
                            region: geoData.region || null,
                            city: geoData.city || null
                        });
                    } else {
                        console.error(`Geolocation API error: ${res.statusCode}`);
                        resolve({ country_code: null, country_name: null });
                    }
                } catch (error) {
                    console.error('Geolocation parse error:', error);
                    resolve({ country_code: null, country_name: null });
                }
            });
        });

        req.on('error', (error) => {
            console.error('Geolocation request error:', error);
            resolve({ country_code: null, country_name: null });
        });

        req.on('timeout', () => {
            req.destroy();
            console.error('Geolocation request timeout');
            resolve({ country_code: null, country_name: null });
        });

        req.end();
    });
};

const getCountryPhoneCode = async (countryCode) => {
    const Country = require('../models/country.js');
    
    if (!countryCode) {
        return null;
    }

    try {
        const country = await Country.findOne({ 
            countrycode: countryCode.toUpperCase() 
        });
        
        return country ? country.countryphonecode : null;
    } catch (error) {
        console.error('Error getting country phone code:', error);
        return null;
    }
};

module.exports = {
    getCountryFromIP,
    getCountryPhoneCode
};
