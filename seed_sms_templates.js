const mongoose = require('mongoose');

// Configurar NODE_ENV
process.env.NODE_ENV = process.env.NODE_ENV || 'development';
const config = require('./config/config');

// Conectar a MongoDB
mongoose.connect(config.db, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    family: 4
}).then(() => {
    console.log('✓ Conectado a MongoDB');
    seedSmsTemplates();
}).catch(err => {
    console.error('Error conectando a MongoDB:', err);
    process.exit(1);
});

// Definir el schema de SMS
const SmsDetailSchema = new mongoose.Schema({
    smsUniqueId: { type: Number, required: true, unique: true },
    smsUniqueTitle: { type: String, default: "" },
    smsContent: { type: String, default: "" }
});

const SmsDetail = mongoose.model('sms_detail', SmsDetailSchema);

// Templates de SMS
const smsTemplates = [
    {
        smsUniqueId: 1,
        smsUniqueTitle: "OTP Verification",
        smsContent: "Your OTP verification code is: XXXXXX"
    },
    {
        smsUniqueId: 2,
        smsUniqueTitle: "Forgot Password",
        smsContent: "Your password reset code is: XXXXXX"
    },
    {
        smsUniqueId: 3,
        smsUniqueTitle: "Registration OTP",
        smsContent: "Welcome! Your registration code is: XXXXXX"
    },
    {
        smsUniqueId: 4,
        smsUniqueTitle: "Trip Accepted",
        smsContent: "Your trip has been accepted by the driver."
    },
    {
        smsUniqueId: 5,
        smsUniqueTitle: "Trip Started",
        smsContent: "Your trip has started."
    },
    {
        smsUniqueId: 6,
        smsUniqueTitle: "Trip Completed",
        smsContent: "Your trip has been completed. Thank you for using our service!"
    },
    {
        smsUniqueId: 7,
        smsUniqueTitle: "Trip Details",
        smsContent: "Trip Details - User: %USERNAME%, Driver: %PROVIDERNAME%, Pickup: %PICKUPADD%, Destination: %DESTINATIONADD%"
    },
    {
        smsUniqueId: 8,
        smsUniqueTitle: "Emergency Contact",
        smsContent: "%USERNAME% has shared their trip with you. Track here: "
    }
];

async function seedSmsTemplates() {
    try {
        // Limpiar templates existentes
        await SmsDetail.deleteMany({});
        console.log('✓ Templates antiguos eliminados');

        // Insertar nuevos templates
        const result = await SmsDetail.insertMany(smsTemplates);
        console.log(`✓ ${result.length} templates de SMS insertados exitosamente`);

        // Mostrar los templates creados
        console.log('\nTemplates creados:');
        result.forEach(template => {
            console.log(`  - ID ${template.smsUniqueId}: ${template.smsUniqueTitle}`);
        });

        console.log('\n✓ Proceso completado exitosamente');
        process.exit(0);
    } catch (error) {
        console.error('Error insertando templates:', error);
        process.exit(1);
    }
}
