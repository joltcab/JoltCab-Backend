const fs = require('fs');
const path = require('path');

// Map of old PascalCase names to new snake_case names
const modelNameMap = {
    'Type': 'type',
    'Country': 'country',
    'City': 'city',
    'Card': 'card',
    'User': 'user',
    'Provider': 'provider',
    'Partner': 'partner',
    'Dispatcher': 'dispatcher',
    'Hotel': 'hotel',
    'Corporate': 'corporate',
    'Promo_Code': 'promo_code',
    'Document': 'document',
    'Airport': 'airport',
    'CityZone': 'city_zone',
    'RedZoneArea': 'red_zone_area',
    'ZoneValue': 'zone_value',
    'City_to_City': 'city_to_city',
    'Airport_to_City': 'airport_to_city',
    'Trip': 'trip',
    'Wallet_history': 'wallet_history',
    'Information': 'information',
    'Payment_Transaction': 'payment_transaction',
    'Settings': 'settings',
    'Reviews': 'reviews',
    'User_promo_use': 'user_promo_used',
    'Provider_Document': 'provider_document',
    'Provider_Vehicle_Document': 'provider_vehicle_document',
    'Partner_Vehicle_Document': 'partner_vehicle_document',
    'User_Document': 'user_document'
};

function updateFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let updated = false;
    
    Object.entries(modelNameMap).forEach(([oldName, newName]) => {
        // Pattern: mongoose.model('OldName') or require('mongoose').model('OldName')
        const patterns = [
            new RegExp(`mongoose\\.model\\(['"]${oldName}['"]\\)`, 'g'),
            new RegExp(`require\\(['"]mongoose['"]\\)\\.model\\(['"]${oldName}['"]\\)`, 'g')
        ];
        
        patterns.forEach(pattern => {
            if (pattern.test(content)) {
                content = content.replace(pattern, (match) => {
                    return match.replace(`'${oldName}'`, `'${newName}'`).replace(`"${oldName}"`, `"${newName}"`);
                });
                updated = true;
            }
        });
    });
    
    if (updated) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✓ Updated: ${filePath}`);
        return true;
    }
    return false;
}

function walkDir(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
            walkDir(filePath, fileList);
        } else if (file.endsWith('.js')) {
            fileList.push(filePath);
        }
    });
    
    return fileList;
}

// Update all controller files
const controllersDir = path.join(__dirname, 'app');
const files = walkDir(controllersDir);

let updatedCount = 0;
files.forEach(file => {
    if (updateFile(file)) {
        updatedCount++;
    }
});

console.log(`\n✓ Updated ${updatedCount} files`);
console.log('Done!');
