var mongoose = require('mongoose');
var mongoosePaginate = require('mongoose-paginate-v2');
var Schema = mongoose.Schema;
var mongoosePages = require('mongoose-pages');
// mongoose-sequence se inicializa globalmente en config/mongoose.js

var transfer_history = new Schema({
    unique_id: Number,
    user_type: Number,
    user_id: {type: Schema.Types.ObjectId},
    country_id: {type: Schema.Types.ObjectId},
    amount: {type: Number, default: 0},
    currency_code: {type: String, default: ""},
    transfer_status: {type: Number , default: 0},
    transfered_by: {type: Number , default: 0},
    error: {type: Object},
    transfer_id: {type: String, default: ''},
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }

}, {
    strict: true,
    timestamps: {
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    }

});


transfer_history.plugin(mongoosePaginate);
// Aplicar autoincrement para unique_id usando mongoose-sequence
if (typeof global.AutoIncrement !== 'undefined') {
    transfer_history.plugin(global.AutoIncrement, { id: 'transfer_history_seq', inc_field: 'unique_id' });
}
mongoosePages.skip(transfer_history);
module.exports = mongoose.model('transfer_history', transfer_history);

